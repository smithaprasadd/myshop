const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const {
  getAllproducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductDetails,
  createProductReview,
  getProductReviews,
  deleteReview,
} = require("../controllers/productController");

const {
  isAuthenticatedUser,
  authorizeRoles
} = require("../middleware/auth");

// ======================
// ADMIN ROUTES
// ======================

// Create product (Admin with image upload)
router.post(
  "/admin/product/new",
  isAuthenticatedUser,
  authorizeRoles("admin"),
  upload.single("image"),
  createProduct
);

// Update & Delete product (Admin)
router
  .route("/admin/product/:id")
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
// PUBLIC ROUTES
// ======================

router.get("/products", getAllproducts);
router.get("/product/:id", getProductDetails);

// ======================
// REVIEW ROUTES
// ======================

router.put("/review", isAuthenticatedUser, createProductReview);
router.get("/reviews", getProductReviews);
router.delete("/reviews", isAuthenticatedUser, deleteReview);

module.exports = router;