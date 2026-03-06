const Order = require("../models/orderModel");
const Product = require("../models/productmodel");
const ErrorHandler = require("../utils/errorhand");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const sendEmail = require("../utils/sendEmail");

// CREATE NEW ORDER
exports.newOrder = catchAsyncErrors(async (req, res, next) => {
    console.log("=== CREATE NEW ORDER START ===");
    
    const {
        shippingInfo,
        orderItems,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
    } = req.body;

    console.log("Order items count:", orderItems?.length);
    console.log("Total price:", totalPrice);

    // Validate required fields
    if (!shippingInfo || !orderItems || orderItems.length === 0) {
        return next(new ErrorHandler("Please provide shipping info and order items", 400));
    }

    const order = await Order.create({
        shippingInfo,
        orderItems,
        paymentInfo: {
            status: "Cash on Delivery",
        },
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        user: req.user._id,
        orderStatus: "Processing",
    });

    console.log("Order created with ID:", order._id);

    // Send email to admin
    try {
        const adminEmail = process.env.SMTP_MAIL;
        const orderItemsList = orderItems.map(item => 
            `- ${item.name} (Qty: ${item.quantity}) - ₹${item.price}`
        ).join('\n');

        const adminMessage = `
New Order Received!

Order ID: ${order._id}
Customer: ${req.user.name}
Email: ${req.user.email}
Phone: ${shippingInfo.phoneNo}

Delivery Address:
${shippingInfo.address}
${shippingInfo.city}, ${shippingInfo.state}
${shippingInfo.country} - ${shippingInfo.pinCode}

Order Items:
${orderItemsList}

Total Amount: ₹${totalPrice}

Please process this order.
        `;

        await sendEmail({
            email: adminEmail,
            subject: `New Order #${order._id}`,
            message: adminMessage,
        });

        console.log("Admin notification email sent");
    } catch (emailError) {
        console.error("Failed to send admin email:", emailError.message);
        // Don't fail the order creation if email fails
    }

    console.log("=== CREATE NEW ORDER END ===");

    res.status(201).json({
        success: true,
        order,
        message: "Order placed successfully!",
    });
});

// GET SINGLE ORDER
exports.getSingleOrder = catchAsyncErrors(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate(
        "user",
        "name email"
    );

    if (!order) {
        return next(new ErrorHandler("Order not found", 404));
    }

    res.status(200).json({
        success: true,
        order,
    });
});

// GET LOGGED-IN USER ORDERS
exports.myOrders = catchAsyncErrors(async (req, res, next) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        orders,
    });
});

// GET ALL ORDERS (ADMIN)
exports.getAllOrders = catchAsyncErrors(async (req, res, next) => {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    
    let totalAmount = 0;
    orders.forEach((order) => {
        totalAmount += order.totalPrice;
    });

    res.status(200).json({
        success: true,
        totalAmount,
        orders,
    });
});

// UPDATE ORDER STATUS (ADMIN)
exports.updateOrder = catchAsyncErrors(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate("user", "name email");

    if (!order) {
        return next(new ErrorHandler("Order not found", 404));
    }

    if (order.orderStatus === "Delivered") {
        return next(
            new ErrorHandler("You have already delivered this order", 400)
        );
    }

    const oldStatus = order.orderStatus;
    const newStatus = req.body.status;

    // Update stock when order is delivered
    if (newStatus === "Delivered") {
        for (const o of order.orderItems) {
            await updateStock(o.product, o.quantity);
        }
        order.deliveredAt = Date.now();
    }

    order.orderStatus = newStatus;
    await order.save({ validateBeforeSave: false });

    // Send email notification to customer
    if (oldStatus !== newStatus) {
        try {
            let emailMessage = "";
            let emailSubject = "";

            if (newStatus === "Shipped") {
                emailSubject = `Order Shipped - #${order._id}`;
                emailMessage = `
Dear ${order.user.name},

Great news! Your order #${order._id} has been shipped and is on its way to you.

Order Details:
${order.orderItems.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n')}

Delivery Address:
${order.shippingInfo.address}
${order.shippingInfo.city}, ${order.shippingInfo.state}
${order.shippingInfo.country} - ${order.shippingInfo.pinCode}

Total Amount: ₹${order.totalPrice}

You will receive another notification once your order is delivered.

Thank you for shopping with us!

Best regards,
MyShop Team
                `;
            } else if (newStatus === "Delivered") {
                emailSubject = `Order Delivered - #${order._id}`;
                emailMessage = `
Dear ${order.user.name},

Your order #${order._id} has been delivered successfully!

Order Details:
${order.orderItems.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n')}

Total Amount: ₹${order.totalPrice}

We hope you enjoy your purchase! If you have any questions or concerns, please don't hesitate to contact us.

Thank you for shopping with us!

Best regards,
MyShop Team
                `;
            } else if (newStatus === "Processing") {
                emailSubject = `Order Confirmed - #${order._id}`;
                emailMessage = `
Dear ${order.user.name},

Your order #${order._id} is being processed.

Order Details:
${order.orderItems.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n')}

Total Amount: ₹${order.totalPrice}

We will notify you once your order is shipped.

Thank you for shopping with us!

Best regards,
MyShop Team
                `;
            }

            if (emailMessage) {
                await sendEmail({
                    email: order.user.email,
                    subject: emailSubject,
                    message: emailMessage,
                });

                console.log(`Status update email sent to ${order.user.email}`);
            }
        } catch (emailError) {
            console.error("Failed to send status update email:", emailError.message);
            // Don't fail the status update if email fails
        }
    }

    res.status(200).json({
        success: true,
        message: "Order status updated successfully",
        order,
    });
});

// UPDATE STOCK
async function updateStock(id, quantity) {
    const product = await Product.findById(id);
    if (product) {
        product.Stock -= parseInt(quantity);
        await product.save({ validateBeforeSave: false });
    }
}

// DELETE ORDER (ADMIN)
exports.deleteOrder = catchAsyncErrors(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(new ErrorHandler("Order not found", 404));
    }

    await order.deleteOne();

    res.status(200).json({
        success: true,
        message: "Order deleted successfully",
    });
});
