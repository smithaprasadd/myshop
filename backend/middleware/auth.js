const catchAsyncErrors = require("./catchAsyncErrors");
const ErrorHandler = require("../utils/errorhand");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// ✅ Check if user is logged in
exports.isAuthenticatedUser = catchAsyncErrors(async (req, res, next) => {

  // ✅ FIX: read token from cookie OR header
  const token =
    req.cookies?.token ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return next(new ErrorHandler("Please login to access this resource", 401));
  }

  const decodedData = jwt.verify(token, process.env.JWT_SECRET);

  req.user = await User.findById(decodedData.id);

  next();
});

// ✅ Role-based access
exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role (${req.user.role}) is not allowed to access this resource`,
          403
        )
      );
    }
    next();
  };
};
