require("dotenv").config();
const dns = require("dns");
const mongoose = require("mongoose");

if (process.env.USE_CUSTOM_DNS === "true") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

mongoose.connection.on("error", (err) => {
  console.error("Lỗi MongoDB sau khi kết nối:", err.message);
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB đã ngắt kết nối");
});

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("Thiếu MONGODB_URI trong file .env");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("Kết nối MongoDB thành công!");
  } catch (error) {
    console.error("Lỗi kết nối MongoDB:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;