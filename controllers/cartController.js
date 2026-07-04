const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

// الحصول على معرف المستخدم
const getCurrentUserId = (req) => {
  const userId = req.headers['x-user-id'] || req.body?.userId || 'guest-user';
  return userId;
};

// @desc    Get current user's cart
// @route   GET /api/cart
exports.getCart = asyncHandler(async (req, res, next) => {
  const userId = getCurrentUserId(req);
  
  let cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    cart = { user: userId, items: [], totalAmount: 0 };
  }

  res.status(200).json({
    status: 'success',
    data: { cart }
  });
});

// @desc    Add product to cart
// @route   POST /api/cart
exports.addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  const userId = getCurrentUserId(req);

  if (!productId) {
    return next(new AppError('Product ID is required', 400));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.stock < quantity) {
    return next(new AppError(`Only ${product.stock} items available in stock`, 400));
  }

  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [{ product: productId, quantity, price: product.price }]
    });
  } else {
    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.stock < newQuantity) {
        return next(new AppError(`Only ${product.stock} items available in stock`, 400));
      }
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }

    await cart.save();
  }

  const populatedCart = await Cart.findById(cart._id).populate('items.product');

  res.status(200).json({
    status: 'success',
    data: { cart: populatedCart }
  });
});

// @desc    Update item quantity in cart
// @route   PUT /api/cart/:productId
exports.updateCartItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = getCurrentUserId(req);

  if (!quantity || quantity < 1) {
    return next(new AppError('Quantity must be at least 1', 400));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (product.stock < quantity) {
    return next(new AppError(`Only ${product.stock} items available in stock`, 400));
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    return next(new AppError('Cart is empty', 404));
  }

  const item = cart.items.find(i => i.product.toString() === productId);
  if (!item) {
    return next(new AppError('Product not found in cart', 404));
  }

  item.quantity = quantity;
  await cart.save();

  const populatedCart = await Cart.findById(cart._id).populate('items.product');

  res.status(200).json({
    status: 'success',
    data: { cart: populatedCart }
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
exports.removeFromCart = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const userId = getCurrentUserId(req);

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    return next(new AppError('Cart is empty', 404));
  }

  const itemExists = cart.items.some(i => i.product.toString() === productId);
  if (!itemExists) {
    return next(new AppError('Product not found in cart', 404));
  }

  cart.items = cart.items.filter(i => i.product.toString() !== productId);
  await cart.save();

  const populatedCart = await Cart.findById(cart._id).populate('items.product');

  res.status(200).json({
    status: 'success',
    data: { cart: populatedCart }
  });
});