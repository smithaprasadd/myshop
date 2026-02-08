const mongoose = require("mongoose");

const connectDatabase = async () => {

    await mongoose.connect(process.env.DB_URL, {
      dbName: "Ecommerce"  
    });

    console.log("MongoDB connected:", mongoose.connection.host);
  }


module.exports = connectDatabase;
