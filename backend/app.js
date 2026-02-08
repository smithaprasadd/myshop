const express = require("express");
const app = express();
app.use(express.json());
const cookieParser = require("cookie-parser");

const errorMiddleware = require("./middleware/error");
const cartRoutes=require("./routes/cartRoutes");
app.use("/api/v1",cartRoutes);

app.use(cookieParser());

// ROUTES
const userRoutes = require("./routes/userRoute");
const productRoutes = require("./routes/productRoute");
const order=require("./routes/orderRoute");
app.use("/api/v1", userRoutes);
app.use("/api/v1", productRoutes);
app.use("/api/v1",order)

// MUST be last
app.use(errorMiddleware);

module.exports = app;
