import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import cors from "cors"
import path from "path"

import authRoutes from "./routes/auth.route.js"
import userRoutes from "./routes/user.route.js"
import postRoutes from "./routes/post.route.js"
import commentRoutes from "./routes/comment.route.js"
import uploadRoutes from "./routes/upload.route.js"

dotenv.config()

// Connect to MongoDB with better error handling and retry
const connectDB = async () => {
  try {
    console.log("🔄 Attempting to connect to MongoDB...")
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    })
    console.log("✅ Database is connected successfully!")
  } catch (err) {
    console.log("❌ Database connection failed:", err.message)
    console.log("💡 Please check your MONGO_URI in .env file")
    console.log("🔄 Retrying connection in 10 seconds...")

    // Retry connection after 10 seconds
    setTimeout(connectDB, 10000)
  }
}

connectDB()

const app = express()

// CORS configuration: allow configuring allowed origins via CORS_ORIGIN env (comma separated)
const defaultOrigins = ['http://localhost:5173', 'http://localhost:5174']
let allowedOrigins = defaultOrigins
if (process.env.CORS_ORIGIN) {
  const raw = process.env.CORS_ORIGIN.trim()
  if (raw === '*') {
    allowedOrigins = true // allow any origin
  } else {
    allowedOrigins = raw.split(',').map(s => s.trim()).filter(Boolean)
  }
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}))

// for allowing json object in req body
app.use(express.json())
app.use(cookieParser())

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// Basic test route
app.get("/api/test", (req, res) => {
  res.json({
    message: "Backend server is working!",
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected"
  })
})

// Test upload page
app.get("/test-upload", (req, res) => {
  res.sendFile(path.join(process.cwd(), 'test-upload.html'))
})

// API Routes
app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use("/api/post", postRoutes)
app.use("/api/comment", commentRoutes)
app.use("/api/upload", uploadRoutes)

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500
  const message = err.message || "Internal Server Error"

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  })
})

app.listen(5000, () => {
  console.log("Server is running on port 5000!")
})
