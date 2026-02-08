const Cart=require("../models/cartModel");
const Product=require("../models/productmodel");
const ErrorHandler=require("../utils/errorhand");
const catchAsyncErrors=require("../middleware/catchAsyncErrors");
exports.addToCart=catchAsyncErrors(async (req,res,next)=>{
    const{productId,quantity}=req.body;
    //find product
    const product=await Product.findById(productId)
if(!product){
    return next(new ErrorHandler("product not found",404));

}
//find users cart
let cart=await Cart.findOne({user:req.user._id});
if(!cart){
    //create new cart for the usser
    cart=await Cart.create({
        user:req.user._id,
        cartItems:[],
    });
}
//check if product already exists in cart
const itemIndex=cart.cartItems.findIndex(
    (item)=> item.product.toString()===productId);
    if(itemIndex >-1){
        //update quantity
        cart.cartItems[itemIndex].quantity+=quantity||1;

    }
    else{
        //add new product
        cart.cartItems.push({
            product:product._id,
            name:product.name,
            price:product.price,
            image:product.images[0]?.url,
            quantity:quantity||1,
        });
    }
    await cart.save();
    res.status(200).json({
        success:true,
        cart,
    });
});
//get my cart
//GET /api/v1/cart/me
exports.getMyCart=catchAsyncErrors(async (req,res,next)=>{
    const cart=await Cart.findOne({user:req.user._id});
    if(!cart){
        return res.status(200).json({
            success:true,
            cart:[],
        });
    }
    res.status(200).json({
        success:true,
        cart,
    });
});
//update cart
//PUT /api/v1/cart/update
exports.updateCartItem=catchAsyncErrors(async (req,res,next)=>{
    const{productId,quantity}=req.body;
    const cart=await Cart.findOne({user:req.user._id});
if(!cart){
    return next(new ErrorHandler("cart not found",404));
}

const item=cart.cartItems.find(
    (item)=>item.product.toString()===productId);

if(!item){
    return next(new ErrorHandler("Item not found in cart",404));

}
item.quantity=quantity;
await cart.save();
res.status(200).json({
    success:true,
    cart,
});
});
//remove item from cart
exports.removeFromCart=catchAsyncErrors(async(req,res,next)=>{
    const cart=await Cart.findOne({user :req.user._id});
    if(!cart){
        return next(new ErrorHandler("Cart not found",404));

    }
    cart.cartItems=cart.cartItems.filter(
        (item)=>item.product.toString()!==req.params.productId
    
    );
    await cart.save();
    res.status(200).json({
        success:true,
        cart,
    });
});