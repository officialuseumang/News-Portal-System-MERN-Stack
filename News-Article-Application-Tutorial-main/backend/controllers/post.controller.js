import Post from "../models/post.model.js"
import { errorHandler } from "../utils/error.js"

export const create = async (req, res, next) => {
  if (!req.user.isAdmin) {
    return next(errorHandler(403, "You are not authorized to create a post!"))
  }

  if (!req.body.title || !req.body.content) {
    return next(errorHandler(400, "Please provide all the required fields!"))
  }

  const slug = req.body.title
    .split(" ")
    .join("-")
    .toLowerCase()
    .replace(/[^a-zA-Z0-9-]/g, "")

  const newPost = new Post({
    ...req.body,
    slug,
    userId: req.user.id,
    // Use imageUrl if provided, otherwise fall back to image field
    image: req.body.imageUrl || req.body.image,
    imageUrl: req.body.imageUrl || req.body.image,
  })

  try {
    const savedPost = await newPost.save()

    res.status(201).json(savedPost)
  } catch (error) {
    next(error)
  }
}

export const getPosts = async (req, res, next) => {
  try {
    const startIndex = parseInt(req.query.startIndex) || 0
    const limit = parseInt(req.query.limit) || 9
    const sortDirection = req.query.sort === "asc" ? 1 : -1

    const posts = await Post.find({
      ...(req.query.userId && { userId: req.query.userId }),
      ...(req.query.category && { category: req.query.category }),
      ...(req.query.slug && { slug: req.query.slug }),
      ...(req.query.postId && { _id: req.query.postId }),
      ...(req.query.searchTerm && {
        $or: [
          { title: { $regex: req.query.searchTerm, $options: "i" } },
          { content: { $regex: req.query.searchTerm, $options: "i" } },
        ],
      }),
    })
      .sort({ updatedAt: sortDirection })
      .skip(startIndex)
      .limit(limit)

    const totalPosts = await Post.countDocuments()

    // Only return demo data if no posts exist globally AND no specific user filter is applied
    if (posts.length === 0 && totalPosts === 0 && !req.query.userId) {
      const dummyPosts = [
        {
          _id: "demo-1",
          title: "Welcome to News Article App",
          content: "This is a sample article to demonstrate the application features. The app includes user authentication, post creation, and comment system. Sign up to start creating your own articles!",
          category: "tech",
          image: "/vite.svg", // Use local vite logo
          slug: "welcome-to-news-article-app",
          userId: "demo-user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: "demo-2",
          title: "Getting Started with React",
          content: "React is a popular JavaScript library for building user interfaces. This article covers the basics of React development and modern web technologies.",
          category: "tech",
          image: "/vite.svg", // Use local vite logo
          slug: "getting-started-with-react",
          userId: "demo-user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: "demo-3",
          title: "Modern Web Development",
          content: "Explore the latest trends and technologies in web development, including frameworks, tools, and best practices for building amazing applications.",
          category: "tech",
          image: "/vite.svg", // Use local vite logo
          slug: "modern-web-development",
          userId: "demo-user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];

      const demoPosts = dummyPosts.slice(startIndex, startIndex + limit);

      return res.status(200).json({
        posts: demoPosts,
        totalPosts: dummyPosts.length,
        lastMonthPosts: 0
      });
    }

    const now = new Date()
    const oneMonthAgo = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      now.getDate()
    )

    const lastMonthPosts = await Post.countDocuments({
      createdAt: { $gte: oneMonthAgo },
    })

    res.status(200).json({
      posts,
      totalPosts,
      lastMonthPosts,
    })
  } catch (error) {
    next(error)
  }
}

// Trending detection: compute a simple weighted score using likes, shares and recency
export const getTrending = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 6
    const category = req.query.category || null

    // Fetch candidate posts (optionally filter by category)
    const query = {
      ...(category && { category }),
    }

    // We can limit to posts created within the last 90 days to keep candidates fresh
    const now = new Date()
    const ninetyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 90)
    query.createdAt = { $gte: ninetyDaysAgo }

    const posts = await Post.find(query)

    // compute recency score and weighted score
    const weights = {
      likes: 0.5,
      shares: 0.3,
      recency: 0.2,
    }

    const scored = posts.map((p) => {
      const daysOld = (Date.now() - new Date(p.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      // recency in [0..1], newer posts closer to 1
      const recency = Math.exp(-daysOld / 7)

      const score = (weights.likes * (p.numberOfLikes || 0)) + (weights.shares * (p.numberOfShares || 0)) + (weights.recency * recency * 10)

      return { post: p, score }
    })

    scored.sort((a, b) => b.score - a.score)

    const top = scored.slice(0, limit).map((s) => s.post)

    res.status(200).json({ posts: top })
  } catch (error) {
    next(error)
  }
}

export const deletepost = async (req, res, next) => {
  // Allow deletion if the requester is the original creator OR any admin
  if (!(req.user.isAdmin || req.user.id === req.params.userId)) {
    return next(
      errorHandler(403, "You are not authorized to delete this post!")
    )
  }

  try {
    await Post.findByIdAndDelete(req.params.postId)

    res.status(200).json("Post has been deleted!")
  } catch (error) {
    next(error)
  }
}

export const updatepost = async (req, res, next) => {
  // Allow update if the requester is the original creator OR any admin
  if (!(req.user.isAdmin || req.user.id === req.params.userId)) {
    return next(
      errorHandler(403, "You are not authorized to update this post!")
    )
  }

  try {
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.postId,
      {
        $set: {
          title: req.body.title,
          content: req.body.content,
          category: req.body.category,
          image: req.body.imageUrl || req.body.image,
          imageUrl: req.body.imageUrl || req.body.image,
        },
      },
      { new: true }
    )

    res.status(200).json(updatedPost)
  } catch (error) {
    next(error)
  }
}

export const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)

    if (!post) {
      return next(errorHandler(404, "Post not found!"))
    }

    const userIndex = post.likes.indexOf(req.user.id)
    const dislikeIndex = post.dislikes.indexOf(req.user.id)

    if (userIndex === -1) {
      // User hasn't liked the post, so add the like
      post.likes.push(req.user.id)
      post.numberOfLikes += 1

      // Remove from dislikes if exists
      if (dislikeIndex !== -1) {
        post.dislikes.splice(dislikeIndex, 1)
        post.numberOfDislikes -= 1
      }
    } else {
      // User already liked the post, so remove the like
      post.likes.splice(userIndex, 1)
      post.numberOfLikes -= 1
    }

    await post.save()

    res.status(200).json({
      likes: post.likes,
      dislikes: post.dislikes,
      numberOfLikes: post.numberOfLikes,
      numberOfDislikes: post.numberOfDislikes,
    })
  } catch (error) {
    next(error)
  }
}

export const dislikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)

    if (!post) {
      return next(errorHandler(404, "Post not found!"))
    }

    const userIndex = post.dislikes.indexOf(req.user.id)
    const likeIndex = post.likes.indexOf(req.user.id)

    if (userIndex === -1) {
      // User hasn't disliked the post, so add the dislike
      post.dislikes.push(req.user.id)
      post.numberOfDislikes += 1

      // Remove from likes if exists
      if (likeIndex !== -1) {
        post.likes.splice(likeIndex, 1)
        post.numberOfLikes -= 1
      }
    } else {
      // User already disliked the post, so remove the dislike
      post.dislikes.splice(userIndex, 1)
      post.numberOfDislikes -= 1
    }

    await post.save()

    res.status(200).json({
      likes: post.likes,
      dislikes: post.dislikes,
      numberOfLikes: post.numberOfLikes,
      numberOfDislikes: post.numberOfDislikes,
    })
  } catch (error) {
    next(error)
  }
}

export const sharePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)

    if (!post) {
      return next(errorHandler(404, "Post not found!"))
    }

    // For shares, we'll just increment the count and add to array
    // (shares can be done multiple times by same user)
    post.shares.push(req.user?.id || 'anonymous')
    post.numberOfShares += 1

    await post.save()

    res.status(200).json({
      shares: post.shares,
      numberOfShares: post.numberOfShares,
    })
  } catch (error) {
    next(error)
  }
}

// Increment click counter (read-more clicks)
export const incrementClick = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId)

    if (!post) {
      return next(errorHandler(404, "Post not found!"))
    }

    // Ensure requester is authenticated (verifyToken middleware will set req.user)
    const userId = req.user?.id
    if (!userId) {
      return next(errorHandler(401, "Unauthorized"))
    }

    // If user already clicked, return current count without incrementing
    if (post.clicks && post.clicks.includes(userId)) {
      return res.status(200).json({ numberOfClicks: post.numberOfClicks, alreadyClicked: true })
    }

    // Record the user click and increment the counter
    post.clicks = post.clicks || []
    post.clicks.push(userId)
    post.numberOfClicks = (post.numberOfClicks || 0) + 1

    await post.save()

    res.status(200).json({ numberOfClicks: post.numberOfClicks })
  } catch (error) {
    next(error)
  }
}
