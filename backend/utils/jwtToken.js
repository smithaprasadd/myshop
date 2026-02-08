const jwt = require("jsonwebtoken");

const sendToken = (user, statusCode, res) => {
  const token = user.getJWTToken();

  res.status(statusCode).json({
    success: true,
    token,
    user,
  });
};

module.exports = sendToken;
