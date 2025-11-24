import mongoose from 'mongoose'

const { Schema } = mongoose

const commentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User'
    },
    articleId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Post'
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
)

// Avoid OverwriteModelError in server restarts
const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema)

export default Comment
