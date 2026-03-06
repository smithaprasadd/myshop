const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Order = require("../models/orderModel");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/errorhand");

// CREATE STRIPE CHECKOUT SESSION
exports.createCheckoutSession = catchAsyncErrors(async (req, res, next) => {
    console.log("=== CREATE CHECKOUT SESSION START ===");
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    console.log("Request body type:", typeof req.body);
    console.log("Request body keys:", Object.keys(req.body));
    
    const { orderId } = req.body;
    console.log("Extracted orderId:", orderId);
    console.log("OrderId type:", typeof orderId);
    console.log("OrderId length:", orderId?.length);

    if (!orderId) {
        console.error("Error: Order ID is missing");
        return next(new ErrorHandler("Order ID is required", 400));
    }

    // Validate ObjectId format
    const mongoose = require("mongoose");
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        console.error("Error: Invalid ObjectId format:", orderId);
        return next(new ErrorHandler("Invalid order ID format", 400));
    }

    // Fetch order from MongoDB
    console.log("Fetching order from database with ID:", orderId);
    const order = await Order.findById(orderId);
    console.log("Order found:", order ? "Yes" : "No");

    if (!order) {
        console.error("Error: Order not found in database for ID:", orderId);
        return next(new ErrorHandler("Order not found", 404));
    }

    console.log("Order details:", {
        id: order._id.toString(),
        user: order.user.toString(),
        itemsCount: order.orderItems?.length,
        totalPrice: order.totalPrice,
        hasOrderItems: !!order.orderItems,
        orderItemsIsArray: Array.isArray(order.orderItems)
    });

    // Verify order belongs to logged-in user
    console.log("Comparing users - Order user:", order.user.toString(), "Logged in user:", req.user._id.toString());
    if (order.user.toString() !== req.user._id.toString()) {
        console.error("Error: User not authorized for this order");
        return next(new ErrorHandler("Not authorized to access this order", 403));
    }

    // Validate Stripe key
    if (!process.env.STRIPE_SECRET_KEY) {
        console.error("Error: Stripe secret key not configured");
        return next(new ErrorHandler("Stripe is not configured. Please contact support.", 500));
    }
    console.log("Stripe key configured:", process.env.STRIPE_SECRET_KEY.substring(0, 10) + "...");

    // Validate order items
    if (!order.orderItems || order.orderItems.length === 0) {
        console.error("Error: Order has no items");
        console.error("orderItems value:", order.orderItems);
        return next(new ErrorHandler("Order has no items", 400));
    }

    try {
        console.log("Creating line items for Stripe...");
        console.log("Number of order items:", order.orderItems.length);
        
        // Create line items from order items
        const lineItems = order.orderItems.map((item, index) => {
            console.log(`Item ${index + 1}:`, {
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                priceType: typeof item.price,
                quantityType: typeof item.quantity
            });

            // Validate item data
            if (!item.name) {
                throw new Error(`Item ${index + 1} is missing name`);
            }
            if (!item.price) {
                throw new Error(`Item ${index + 1} is missing price`);
            }
            if (!item.quantity) {
                throw new Error(`Item ${index + 1} is missing quantity`);
            }

            // Parse price and quantity (they might be strings in the model)
            const itemPrice = typeof item.price === 'string' ? parseFloat(item.price) : item.price;
            const itemQuantity = typeof item.quantity === 'string' ? parseInt(item.quantity) : item.quantity;

            // Validate parsed values
            if (isNaN(itemPrice) || itemPrice <= 0) {
                throw new Error(`Item ${index + 1} has invalid price: ${item.price}`);
            }
            if (isNaN(itemQuantity) || itemQuantity <= 0) {
                throw new Error(`Item ${index + 1} has invalid quantity: ${item.quantity}`);
            }

            const unitAmount = Math.round(itemPrice * 100);
            console.log(`Item ${index + 1} unit amount (paise):`, unitAmount);

            return {
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: item.name,
                    },
                    unit_amount: unitAmount,
                },
                quantity: itemQuantity,
            };
        });

        console.log("Line items created successfully:", lineItems.length);

        // Add tax and shipping as line items if applicable
        if (order.taxPrice && order.taxPrice > 0) {
            console.log("Adding tax:", order.taxPrice);
            lineItems.push({
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: "Tax (18%)",
                    },
                    unit_amount: Math.round(order.taxPrice * 100),
                },
                quantity: 1,
            });
        }

        if (order.shippingPrice && order.shippingPrice > 0) {
            console.log("Adding shipping:", order.shippingPrice);
            lineItems.push({
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: "Shipping Charges",
                    },
                    unit_amount: Math.round(order.shippingPrice * 100),
                },
                quantity: 1,
            });
        }

        console.log("Total line items:", lineItems.length);
        console.log("Creating Stripe session...");

        // Validate URLs
        const successUrl = `${process.env.FRONTEND_URL}/payment/success?orderId=${orderId}`;
        const cancelUrl = `${process.env.FRONTEND_URL}/payment/cancel?orderId=${orderId}`;
        
        console.log("Success URL:", successUrl);
        console.log("Cancel URL:", cancelUrl);

        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: lineItems,
            mode: "payment",
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: {
                orderId: orderId.toString(),
            },
        });

        console.log("Stripe session created successfully!");
        console.log("Session ID:", session.id);
        console.log("Session URL:", session.url);
        console.log("=== CREATE CHECKOUT SESSION END ===");

        res.status(200).json({
            success: true,
            sessionId: session.id,
            url: session.url,
        });
    } catch (stripeError) {
        console.error("=== STRIPE ERROR ===");
        console.error("Error message:", stripeError.message);
        console.error("Error type:", stripeError.type);
        console.error("Error code:", stripeError.code);
        console.error("Error stack:", stripeError.stack);
        console.error("=== END STRIPE ERROR ===");
        
        return next(new ErrorHandler(`Payment setup failed: ${stripeError.message}`, 500));
    }
});


// PAYMENT SUCCESS HANDLER
exports.paymentSuccess = catchAsyncErrors(async (req, res, next) => {
    const { orderId } = req.query;

    if (!orderId) {
        return next(new ErrorHandler("Order ID is required", 400));
    }

    // Find order by ID
    const order = await Order.findById(orderId);

    if (!order) {
        return next(new ErrorHandler("Order not found", 404));
    }

    // Update payment information
    order.paymentInfo.status = "Paid";
    order.paymentInfo.id = "stripe_test_payment";
    order.paidAt = Date.now();

    // Save order
    await order.save();

    res.status(200).json({
        success: true,
        message: "Payment successful",
        order,
    });
});

// PAYMENT CANCEL HANDLER
exports.paymentCancel = catchAsyncErrors(async (req, res, next) => {
    const { orderId } = req.query;

    res.status(200).json({
        success: true,
        message: "Payment cancelled",
        orderId,
    });
});
