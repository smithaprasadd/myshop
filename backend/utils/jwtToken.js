const jwt = require("jsonwebtoken");

const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();

  res.status(statusCode).json({
    success: true,
    token,
    user:{
      _id:user._id,
      name:user.name,
      email:user.email,
      role:user.role,
    },
  });
};

module.exports = sendToken;
