import bcryptjs from "bcryptjs"
import User from "../models/user.model.js"
import { errorHandler } from "../utils/error.js"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"

export const signup = async (req, res, next) => {
  const { username, email, password } = req.body

  if (
    !username ||
    !email ||
    !password ||
    username === "" ||
    email === "" ||
    password === ""
  ) {
    return next(errorHandler(400, "All fields are required"))
  }

  const hashedPassword = bcryptjs.hashSync(password, 10)

  const newUser = new User({
    username,
    email,
    password: hashedPassword,
  })

  try {
    await newUser.save()

    res.json("Signup successful")
  } catch (error) {
    next(error)
  }
}

export const signin = async (req, res, next) => {
  const { email, password } = req.body

  if (!email || !password || email === "" || password === "") {
    return next(errorHandler(400, "All fields are required"))
  }

  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return next(errorHandler(503, "Database connection unavailable. Please check your internet connection and try again."))
    }

    const validUser = await User.findOne({ email }).maxTimeMS(5000) // 5 second timeout

    if (!validUser) {
      return next(errorHandler(404, "User not found"))
    }

    if (!validUser.isActive) {
      return next(errorHandler(403, "Your account has been deactivated. Please contact the administrator."))
    }

    const validPassword = bcryptjs.compareSync(password, validUser.password)

    if (!validPassword) {
      return next(errorHandler(400, "Wrong Credentials"))
    }

    const token = jwt.sign(
      { id: validUser._id, isAdmin: validUser.isAdmin },
      process.env.JWT_SECRET
    )

    const { password: pass, ...rest } = validUser._doc

    res.status(200).cookie("access_token", token, { httpOnly: true }).json(rest)
  } catch (error) {
    next(error)
  }
}

export const google = async (req, res, next) => {
  const { email, name, profilePhotoUrl } = req.body

  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return next(errorHandler(503, "Database connection unavailable. Please try again later."))
    }

    const user = await User.findOne({ email }).maxTimeMS(5000)

    if (user) {
      if (!user.isActive) {
        return next(errorHandler(403, "Your account has been deactivated. Please contact the administrator."))
      }

      const token = jwt.sign(
        { id: user._id, isAdmin: user.isAdmin },
        process.env.JWT_SECRET
      )

      const { password: pass, ...rest } = user._doc

      return res
        .status(200)
        .cookie("access_token", token, {
          httpOnly: true,
        })
        .json(rest)
    }

    const generatedPassword =
      Math.random().toString(36).slice(-8) +
      Math.random().toString(36).slice(-8)

    const hashedPassword = bcryptjs.hashSync(generatedPassword, 10)

    const newUser = new User({
      username:
        name.toLowerCase().split(" ").join("") +
        Math.random().toString(9).slice(-4),
      email,
      password: hashedPassword,
      profilePicture: profilePhotoUrl,
    })

    await newUser.save()

    const token = jwt.sign(
      { id: newUser._id, isAdmin: newUser.isAdmin },
      process.env.JWT_SECRET
    )

    const { password: pass, ...rest } = newUser._doc

    return res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
      })
      .json(rest)
  } catch (error) {
    next(error)
  }
}

// Test admin login route for development
export const testAdminLogin = async (req, res, next) => {
  const { email } = req.body

  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return next(errorHandler(503, "Database connection unavailable. Please try again later."))
    }

    const user = await User.findOne({ email }).maxTimeMS(5000)

    if (!user) {
      return next(errorHandler(404, "User not found. Please sign up first."))
    }

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT_SECRET
    )

    const { password: pass, ...rest } = user._doc

    return res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: true,
      })
      .json(rest)
  } catch (error) {
    next(error)
  }
}
