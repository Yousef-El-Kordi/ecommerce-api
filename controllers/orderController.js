const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

// ✅ Fixed: Check headers first, use optional chaining for body
const getCurrentUserId = (req) => {
  return req.headers['x-user-id'] || req.body?.userId || 'guest-user';
};

// @desc    Create order from cart (checkout)
// @route   POST /api/orders
exports.createOrder = asyncHandler(async (req, res, next) => {
  const userId = getCurrentUserId(req);
  const { shippingAddress } = req.body;

  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    return next(new AppError('Cart is empty. Cannot create order.', 400));
  }

  // التحقق من توفر المخزون وحساب الإجمالي من قاعدة البيانات
  let serverCalculatedTotal = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product._id);

    if (!product) {
      return next(new AppError(`Product ${item.product.name} no longer exists`, 400));
    }

    if (product.stock < item.quantity) {
      return next(new AppError(`Insufficient stock for ${product.name}. Available: ${product.stock}`, 400));
    }

    // حساب الإجمالي باستخدام سعر قاعدة البيانات (ليس سعر السلة)
    const itemTotal = product.price * item.quantity;
    serverCalculatedTotal += itemTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      quantity: item.quantity,
      price: product.price
    });

    // تقليل المخزون
    product.stock -= item.quantity;
    await product.save();
  }

  // إنشاء الطلب
  const order = await Order.create({
    user: userId,
    items: orderItems,
    totalAmount: serverCalculatedTotal,
    shippingAddress: shippingAddress || {}
  });

  // تفريغ السلة
  await Cart.findOneAndDelete({ user: userId });

  res.status(201).json({
    status: 'success',
    data: { order }
  });
});

// @desc    List all past orders for current user
// @route   GET /api/orders
exports.getUserOrders = asyncHandler(async (req, res, next) => {
  const userId = getCurrentUserId(req);
  const orders = await Order.find({ user: userId })
    .populate('items.product')
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: { orders }
  });
});

// @desc    Get single order by ID
// @route   GET /api/orders/:id
exports.getOrder = asyncHandler(async (req, res, next) => {
  const userId = getCurrentUserId(req);
  const order = await Order.findOne({ _id: req.params.id, user: userId })
    .populate('items.product');

  if (!order) {
    return next(new AppError('Order not found or access denied', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { order }
  });
});