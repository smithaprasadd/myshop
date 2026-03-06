const express = require("express");
const router = express.Router();

const { 
    createCheckoutSession, 
    paymentSuccess, 
    paymentCancel 
} = require("../controllers/paymentController");
const { isAuthenticatedUser } = require("../middleware/auth");

router.route("/payment/create-checkout-session").post(isAuthenticatedUser, createCheckoutSession);
router.route("/payment/success").get(paymentSuccess);
router.route("/payment/cancel").get(paymentCancel);

module.exports = router;
