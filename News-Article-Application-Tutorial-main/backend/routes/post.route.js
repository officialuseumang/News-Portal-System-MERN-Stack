import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import {
  create,
  deletepost,
  getPosts,
  getTrending,
  updatepost,
  likePost,
  dislikePost,
  sharePost,
  incrementClick,
} from "../controllers/post.controller.js"

const router = express.Router()

router.post("/create", verifyToken, create)
router.get("/getposts", getPosts)
router.get("/trending", getTrending)
router.delete("/deletepost/:postId/:userId", verifyToken, deletepost)
router.put("/updatepost/:postId/:userId", verifyToken, updatepost)
router.put("/likepost/:postId", verifyToken, likePost)
router.put("/dislikepost/:postId", verifyToken, dislikePost)
router.put("/sharepost/:postId", sharePost) // No auth required for sharing
router.put("/click/:postId", verifyToken, incrementClick) // Increment read-more click count (auth required)

export default router
