require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// Import routes
const authRoutes = require("./src/routes/auth");
const companyRoutes = require("./src/routes/companies");
const userRoutes = require("./src/routes/users");
const projectRoutes = require("./src/routes/projects");
const materialRoutes = require("./src/routes/materials");
const inventoryRoutes = require("./src/routes/inventory");
const stockTransactionRoutes = require("./src/routes/stockTransactions");
const materialRequestRoutes = require("./src/routes/materialRequests");
const notificationRoutes = require("./src/routes/notifications");
const reportRoutes = require("./src/routes/reports");

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/stockTransactions", stockTransactionRoutes);
app.use("/api/materialRequests", materialRequestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ msg: err.message });
  }
  res.status(500).json({ msg: err.message || "Server error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));