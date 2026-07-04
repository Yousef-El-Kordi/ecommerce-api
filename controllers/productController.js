const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

// @desc    Get all products (populated with category)
// @route   GET /api/products
exports.getAllProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find().populate('category');
  res.status(200).json({
    status: 'success',
    results: products.length,
    data: { products }
  });
});

// @desc    Get single product (populated with category)
// @route   GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate('category');

  if (!product) {
    return next(new AppError('No product found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { product }
  });
});

// @desc    Create new product
// @route   POST /api/products
exports.createProduct = asyncHandler(async (req, res, next) => {
  // التحقق من وجود الفئة
  const categoryExists = await require('../models/Category').findById(req.body.category);
  if (!categoryExists) {
    return next(new AppError('Category not found. Please provide a valid category ID.', 400));
  }

  const product = await Product.create(req.body);
  res.status(201).json({
    status: 'success',
    data: { product }
  });
});

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = asyncHandler(async (req, res, next) => {
  if (req.body.category) {
    const categoryExists = await require('../models/Category').findById(req.body.category);
    if (!categoryExists) {
      return next(new AppError('Category not found. Please provide a valid category ID.', 400));
    }
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!product) {
    return next(new AppError('No product found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { product }
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new AppError('No product found with that ID', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});