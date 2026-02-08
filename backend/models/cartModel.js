const mongoose=require("mongoose");
const cartSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.ObjectId,
        ref:"User",
        required:true,
        
    },
    cartItems:[
        {
            product:{
                type:mongoose.Schema.ObjectId,
                ref:"Product",
                required:true,
            },
            name:String,
            price:Number,
            image:String,
            quantity:{
                type:Number,
                default:1,
            },
        },
    ],
});
module.exports=mongoose.model("Cart",cartSchema);