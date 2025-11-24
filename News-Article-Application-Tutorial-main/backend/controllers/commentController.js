import Comment from '../models/Comment.js'
import { errorHandler } from '../utils/error.js'
import { checkToxicity } from '../services/toxicityService.js'

export const postComment = async (req, res, next) => {
  try {
    const { userId, articleId, text } = req.body

    if (!userId || !articleId || !text) {
      return next(errorHandler(400, 'Missing required fields: userId, articleId, text'))
    }

    // Ensure authenticated user is same as userId
    if (!req.user || req.user.id !== userId) {
      return next(errorHandler(403, 'You are not allowed to post a comment for this user'))
    }

    // Check toxicity
    const toxicLabels = await checkToxicity(text)

    if (Array.isArray(toxicLabels) && toxicLabels.length > 0) {
      return res.status(400).json({ success: false, toxic: toxicLabels })
    }

    // Safe - create comment
    const newComment = new Comment({ userId, articleId, text, createdAt: new Date() })
    await newComment.save()

    return res.status(201).json({ success: true, comment: newComment })
  } catch (error) {
    next(error)
  }
}

export default { postComment }
