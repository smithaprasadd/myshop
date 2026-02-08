const Product = require("../models/productmodel");
const ErrorHandler = require("../utils/errorhand");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ApiFeatures = require("../utils/apifeatures");

// CREATE PRODUCT
exports.createProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    product,
  });
});

// GET ALL PRODUCTS
exports.getAllproducts = catchAsyncErrors(async (req, res, next) => {
  
  const resultPerPage = 5;

  const apiFeature = new ApiFeatures(Product.find(), req.query)
    .search()
    .filter()
    .pagination(resultPerPage);

  const products = await apiFeature.query;

  res.status(200).json({
    success: true,
    products,
  });
});

// GET PRODUCT DETAILS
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

// UPDATE PRODUCT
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

// DELETE PRODUCT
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
// CREATE OR UPDATE REVIEW
exports.createProductReview = catchAsyncErrors(async (req, res, next) => {
  const { rating, comment, productId } = req.body;

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
  };

  const product = await Product.findById(productId);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  // check if user already reviewed
  const isReviewed = product.reviews.find(
    (rev) => rev.user.toString() === req.user._id.toString()
  );

  if (isReviewed) {
    // update review
    product.reviews.forEach((rev) => {
      if (rev.user.toString() === req.user._id.toString()) {
        rev.rating = rating;
        rev.comment = comment;
      }
    });
  } else {
    // add new review
    product.reviews.push(review);
    product.numOfReviews = product.reviews.length;
  }

  // calculate average rating
  product.ratings =
    product.reviews.reduce((acc, item) => acc + item.rating, 0) /
    product.reviews.length;

  await product.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review submitted successfully",
  });
});
// GET ALL REVIEWS OF A PRODUCT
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

// DELETE REVIEW
exports.deleteReview = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.query.productId);

  if (!product) {
    return next(new ErrorHandler("Product not found", 404));
  }

  const reviews = product.reviews.filter(
    (rev) => rev._id.toString() !== req.query.id.toString()
  );

  let ratings = 0;
  if (reviews.length > 0) {
    ratings =
      reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length;
  }

  const numOfReviews = reviews.length;

  await Product.findByIdAndUpdate(
    req.query.productId,
    {
      reviews,
      ratings,
      numOfReviews,
    },
    {
      new: true,
      runValidators: true,
      usefindAndModify:false,
    }
  );

  res.status(200).json({
    success: true,
    message: "Review deleted successfully",
  });
});
//get all reviews
exports.getProductReviews=catchAsyncErrors(async(req,res,next)=>{
  const product=await Product.findById(req,query.id);
  if(!product){
    return next(new ErrorHandler("product not found",404));

  }
  res.status(200).json({
    success:true,
    reviews:product.reviews,

  });

});
exports.createProductReview=catchAsyncErrors(async(req,res,next)=>{
  const {rating,comment,productId}=req.body
 
  const review={
    user:req.user._id,
    name:req.body.name,
    rating:Number(rating),
    comment,
  };
  const product=await Product.findbiId(productId);
  const isReviewed=product.reviews.find(rev=> rev.user.toString()===req.user._id.toString())
  if(isReviewed){
product.reviews.forEach(rev=>{
  if(rev.user.toString()===req.user._id.toString())
  rev.rating=rating,
  rev.comment=comment;
});
  }
  else{
    product.reviews.push(review);
    product.numOfReviews=product.reviews.length
  }
  let avg=0;
  product.ratings=product.reviews.forEach(rev=>{
    avg=avg+rev.rating
  })/product.reviews.length;
  await product.save({validateBeforeSave:false});
  res.status(200).json({
    success:true,
    
  });
});



