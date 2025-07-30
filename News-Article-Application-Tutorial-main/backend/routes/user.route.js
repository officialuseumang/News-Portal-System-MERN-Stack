import express from "express"
import {
  toggleUserStatus,
  getUserById,
  getUsers,
  signout,
  updateUser,
} from "../controllers/user.contoller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.put("/update/:userId", verifyToken, updateUser)
router.put("/toggle-status/:userId", verifyToken, toggleUserStatus)
router.post("/signout", signout)

router.get("/getusers", verifyToken, getUsers)

router.get("/:userId", getUserById)

export default router
