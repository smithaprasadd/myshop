const express = require("express");
const {
  getAllproducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductDetails,
} = require("../controllers/productController");

const {
  isAuthenticatedUser,
  authorizeRoles
} = require("../middleware/auth");

const router = express.Router();
const {
  createProductReview,
  getProductReviews,
  deleteReview,
} = require("../controllers/productController");


// ======================
// ADMIN ONLY ROUTES
// ======================



// Create product (Admin)
router.post(
  "/product/new",
  isAuthenticatedUser,
  authorizeRoles("admin"),
  createProduct
);

// Update & Delete product (Admin)
router
  .route("/product/:id")
  .put(
    isAuthenticatedUser,
    authorizeRoles("admin"),
    updateProduct
  )
  .delete(
    isAuthenticatedUser,
    authorizeRoles("admin"),
    deleteProduct
  );

// ======================
// PUBLIC ROUTE
// ======================
router.get("/product/:id", getProductDetails);
router.get("/products",getAllproducts);
// REVIEWS (USER ONLY)
router.put("/review", isAuthenticatedUser, createProductReview);
router.get("/reviews", getProductReviews);
router.delete("/reviews", isAuthenticatedUser, deleteReview);

module.exports = router;
