const express=require("express");
const{
    addToCart,
    getMyCart,
    updateCartItem,
    removeFromCart,
}=require("../controllers/cartControllers");
const {isAuthenticatedUser}=require("../middleware/auth");
const router=express.Router();
router.post("/cart/add",isAuthenticatedUser,addToCart);
router.get("/cart/me",isAuthenticatedUser,getMyCart);
router.put("/cart/update",isAuthenticatedUser,updateCartItem);
router.delete("cart/remove/:productId",isAuthenticatedUser,removeFromCart);
module.exports=router;