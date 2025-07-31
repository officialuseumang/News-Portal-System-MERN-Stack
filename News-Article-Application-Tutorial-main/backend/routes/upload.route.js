import express from 'express';
import upload from '../utils/multer.js';
import { verifyToken } from '../utils/verifyUser.js';
import path from 'path';

const router = express.Router();

// Upload single image for posts
router.post('/upload-post-image', verifyToken, upload.single('image'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided!'
      });
    }

    // Return the file path that will be saved in database
    const imageUrl = `/uploads/posts/${req.file.filename}`;
    
    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully!',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    next(error);
  }
});

// Upload single image for profile pictures
router.post('/upload-profile-image', verifyToken, upload.single('image'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided!'
      });
    }

    // Return the file path that will be saved in database
    const imageUrl = `/uploads/posts/${req.file.filename}`;
    
    res.status(200).json({
      success: true,
      message: 'Profile image uploaded successfully!',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    next(error);
  }
});

export default router;
