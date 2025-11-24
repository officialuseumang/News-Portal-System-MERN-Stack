import mongoose from "mongoose"

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      unique: true,
    },
    category: {
      type: String,
      default: "uncategorized",
    },
    image: {
      type: String,
      default:
        "https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600",
    },
    imageUrl: {
      type: String,
      default: null,
    },
    content: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    likes: {
      type: Array,
      default: [],
    },
    dislikes: {
      type: Array,
      default: [],
    },
    shares: {
      type: Array,
      default: [],
    },
    clicks: {
      type: Array,
      default: [],
    },
    numberOfLikes: {
      type: Number,
      default: 0,
    },
    numberOfDislikes: {
      type: Number,
      default: 0,
    },
    numberOfShares: {
      type: Number,
      default: 0,
    },
    numberOfClicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

const Post = mongoose.model("Post", postSchema)

export default Post
