import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import {
  create,
  deletepost,
  getPosts,
  updatepost,
  likePost,
  dislikePost,
  sharePost,
} from "../controllers/post.controller.js"

const router = express.Router()

router.post("/create", verifyToken, create)
router.get("/getposts", getPosts)
router.delete("/deletepost/:postId/:userId", verifyToken, deletepost)
router.put("/updatepost/:postId/:userId", verifyToken, updatepost)
router.put("/likepost/:postId", verifyToken, likePost)
router.put("/dislikepost/:postId", verifyToken, dislikePost)
router.put("/sharepost/:postId", sharePost) // No auth required for sharing

export default router
