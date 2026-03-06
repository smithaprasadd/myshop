const mongoose=require("mongoose");
const orderSchema=new mongoose.Schema({
    shippingInfo:{
        address:{type:String, required:true},
         city:{type:String, required:true},
          state:{type:String, required:true},
           country:{type:String, required:true},
           pinCode:{
            type:Number,
            required:true,
            
           },
           phoneNo:{
            type:Number,
            required:true,

           },

    },
    orderItems:[
        {
            name:{
                type:String, required:true,

            },
            price:{
                type:String, required:true,
            },
            quantity:{
                type:String, required:true,
            },
            image:{
                type:String, required:true,
            },
            product:{
                type:mongoose.Schema.ObjectId,
                ref:"Product",
                required:true,

            },
        },
    ],
 user:{
     type:mongoose.Schema.ObjectId,
     ref:"User",
     required:true,
   },
   paymentInfo:{
    id:{ type:String, required:false,

    },
    status:{
         type:String, 
         required:false,
         default:"Cash on Delivery"
    }

   },
   paidAt:{
    type:Date,
    required:false,
   },
   taxPrice:{
    type:Number,
    default:0
   },
   itemsPrice:{
    type:Number,
    default:0
   },
   shippingPrice:{
    type:Number,
    default:0,
   },
orderStatus:{
    type:String,
    required:true,
    default:"Processing"
},
deliveredAt:Date,
createdAt:{
    type:Date,
    default:Date.now,
},
});
module.exports=mongoose.model("Order",orderSchema)
