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

    // If no posts exist, return demo data for better UX
    if (posts.length === 0 && totalPosts === 0) {
      const dummyPosts = [
        {
          _id: "demo-1",
          title: "Welcome to News Article App",
          content: "This is a sample article to demonstrate the application features. The app includes user authentication, post creation, and comment system. Sign up to start creating your own articles!",
          category: "Technology",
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
          category: "Programming",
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
          category: "Web Development",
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

export const deletepost = async (req, res, next) => {
  if (!req.user.isAdmin || req.user.id !== req.params.userId) {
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
  if (!req.user.isAdmin || req.user.id !== req.params.userId) {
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
