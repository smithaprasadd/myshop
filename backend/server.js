const cors=require("cors");
const app = require("./app");
app.use(cors());
const dotenv = require("dotenv");
const connectDatabase = require("./config/database");

// Load env variables
dotenv.config({ path: "backend/config/config.env" });

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.log(`Error: ${err.message}`);
  console.log("Shutting down due to uncaught exception");
  process.exit(1);
});

console.log("DB_URL =", process.env.DB_URL);
console.log("Starting server...");

let server; 

// Connect DB and start server
const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await connectDatabase();

    server = app.listen(process.env.PORT, () => {
      console.log(`Server running at http://localhost:${process.env.PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();

// Handle unhandled promise rejection
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.message}`);
  console.log("Shutting down due to unhandled promise rejection");

  if (server) {
    server.close(() => {
      process.exit(1);
    });
  }
});
