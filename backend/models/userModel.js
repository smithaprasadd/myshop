const mongoose=require("mongoose");
const validator=require("validator");
const bcrypt=require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto=require("crypto");
const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:[true ,"enter name"],
        maxLength:[30,"Name cannot exceed 30 char"],
        minLength:[4,"Name should have more than 5 characters"]
    },
    email:{
        type:String,
        required:[true,"Please enter your email"],
        unique:true,
        validate:[validator.isEmail,"please enter valid email"]


    },
    password:{
        type:String,
        required:[true,"please enter you password"],
        minLength:[8,"password should be greater than 8"],
        select:false,
    },
    avatar:{
         
        public_id:{
            type:String,
            required:false,
        },
         url:{
            type:String,
            required:false,
},
    },
    role:{
        type:String,
        default:"user",
    },
    resetPasswordToken:String,
      resetPasswordExpire:Date,   


});
userSchema.pre("save",async function(next){
    if(!this.isModified("password")){
 return;
    }

    this.password= await bcrypt.hash(this.password,10);
    

});
//jwt token
userSchema.methods.getJWTToken=function(){
    return jwt.sign({id:this._id},process.env.JWT_SECRET,{
expiresIn: process.env.JWT_EXPIRE,
    });

};

//compare password
userSchema.methods.comparePassword=async function(enteredPassword){
return bcrypt.compare(enteredPassword,this.password);
};
//generating password reset token
userSchema.methods.getResetPasswordToken=function(){
    //generating token
    const resetToken=crypto.randomBytes(20).toString("hex");
    //hashing and add to userschema 
    this.resetPasswordToken=crypto.createHash("sha256").update(resetToken).digest("hex");
this.resetPasswordExpire=Date.now()+15*60*1000;
return resetToken;
}
    

module.exports=mongoose.model("User",userSchema);