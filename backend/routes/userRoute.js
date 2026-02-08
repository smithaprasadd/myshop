const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  logout,
  forgotPassword,
  resetPassword,
  getUserDetails,
  updateUserPassword,
  updateProfile,
  getAllUsers,
  getSingleUser,
  deleteProfile,
  updateUserRole,// ✅ ADD THIS
  createProductReview

} = require("../controllers/userController");
const{isAuthenticatedUser,authorizeRoles}=require("../middleware/auth");
router.post("/register", registerUser);
router.post("/login", loginUser);
router.put("/password/reset/:token",resetPassword);
router.route("/logout").get(logout);
router.route("/password/forgot").post(forgotPassword);
router.route("/me").get(isAuthenticatedUser,getUserDetails);
router.route("/password/update").put(isAuthenticatedUser,updateUserPassword);
router.route("/me/update").put(isAuthenticatedUser,updateProfile)
router.route("/admin/users").get(isAuthenticatedUser,authorizeRoles("admin"),getAllUsers);
router.route("/admin/user/:id").get(isAuthenticatedUser,authorizeRoles("admin"),getSingleUser).put(isAuthenticatedUser,authorizeRoles("admin"),updateUserRole).delete(isAuthenticatedUser,authorizeRoles("admin"),deleteProfile);
router.route("/review").put(isAuthenticatedUser,createProductReview);

module.exports = router;
