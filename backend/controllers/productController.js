const Product = require("../models/productmodel");
const ErrorHandler = require("../utils/errorhand");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ApiFeatures = require("../utils/apifeatures");

// ==========================================
// CREATE PRODUCT (ADMIN)
// ==========================================
exports.createProduct = catchAsyncErrors(async (req, res, next) => {

  if (!req.file) {
    return next(new ErrorHandler("Image is required", 400));
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  const product = await Product.create({
    name: req.body.name,
    price: req.body.price,
    description: req.body.description,
    category: req.body.category,
    stock: req.body.stock,
    user: req.user._id,
    images: [
      {
        public_id: req.file.filename,
        url: imageUrl,
      },
    ],
  });

  res.status(201).json({
    success: true,
    product,
  });
});
// ==========================================
// GET ALL PRODUCTS
// ==========================================
exports.getAllproducts = catchAsyncErrors(async (req, res, next) => {
  console.log("GET ALL PRODUCTS - Query params:", req.query);
  
  // If there's a keyword, don't paginate to show all search results
  const keyword = req.query.keyword;
  
  if (keyword) {
    // Search without pagination
    const apiFeature = new ApiFeatures(Product.find(), req.query)
      .search()
      .filter();

    const products = await apiFeature.query;
    
    console.log(`Found ${products.length} products for keyword: "${keyword}"`);

    res.status(200).json({
      success: true,
      products,
      count: products.length,
    });
  } else {
    // Regular listing with pagination
    const resultPerPage = 20;

    const apiFeature = new ApiFeatures(Product.find(), req.query)
      .search()
      .filter()
      .pagination(resultPerPage);

    const products = await apiFeature.query;

    res.status(200).json({
      success: true,
      products,
      count: products.length,
    });
  }
});

// ==========================================
// GET SINGLE PRODUCT
// ==========================================
exports.getProductDetails = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    product,
  });
});

// ==========================================
// UPDATE PRODUCT (ADMIN)
// ==========================================
exports.updateProduct = catchAsyncErrors(async (req, res, next) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    product,
  });
});

// ==========================================
// DELETE PRODUCT (ADMIN)
// ==========================================
exports.deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});
// ==========================================
// CREATE OR UPDATE REVIEW
// ==========================================
exports.createProductReview = catchAsyncErrors(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  const product = await Product.findById(productId);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const isReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString()
  );

  if (isReviewed) {
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString()) {
        rev.rating = Number(rating);
        rev.comment = comment;
      }
    });
  } else {
    product.reviews.push(review);
    product.numOfReviews = product.reviews.length;
  }

  product.ratings =
    product.reviews.reduce((acc, item) => acc + item.rating, 0) /
    product.reviews.length;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review submitted successfully",
  });
});

// ==========================================
// GET PRODUCT REVIEWS
// ==========================================
exports.getProductReviews = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.query.id);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  res.status(200).json({
    success: true,
    reviews: product.reviews,
  });
});

// ==========================================
// DELETE REVIEW
// ==========================================
exports.deleteReview = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  const reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== req.query.id.toString()
  );

  product.reviews = reviews;
  product.numOfReviews = reviews.length;

  product.ratings =
    reviews.length === 0
      ? 0
      : reviews.reduce((acc, item) => acc + item.rating, 0) /
        reviews.length;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
});