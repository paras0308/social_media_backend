const { likePost, unlikePost, getPostLikes, getUserLikes } = require("../models/like");
const logger = require("../utils/logger");

/**
 * Like a post
 */
const like = async (req, res) => {
  try {
    const { post_id } = req.body;
    const userId = req.user.id;

    const success = await likePost(userId, parseInt(post_id));

    if (!success) {
      return res.status(400).json({ error: "Post already liked" });
    }

    logger.verbose(`User ${userId} liked post ${post_id}`);
    res.json({ message: "Post liked successfully" });
  } catch (error) {
    logger.critical("Like post error:", error);
    
    // Handle foreign key constraint errors
    if (error.code === '23503') {
      return res.status(404).json({ error: "Post not found" });
    }
    
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Unlike a post
 */
const unlike = async (req, res) => {
  try {
    const { post_id } = req.params;
    const userId = req.user.id;

    const success = await unlikePost(userId, parseInt(post_id));

    if (!success) {
      return res.status(400).json({ error: "Post not liked" });
    }

    logger.verbose(`User ${userId} unliked post ${post_id}`);
    res.json({ message: "Post unliked successfully" });
  } catch (error) {
    logger.critical("Unlike post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get likes for a post
 */
const getPostLikesController = async (req, res) => {
  try {
    const { post_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const likes = await getPostLikes(parseInt(post_id), limit, offset);

    res.json({
      likes,
      pagination: {
        page,
        limit,
        hasMore: likes.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get post likes error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get posts liked by a user
 */
const getUserLikesController = async (req, res) => {
  try {
    const { user_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const likedPosts = await getUserLikes(parseInt(user_id), limit, offset);

    res.json({
      likedPosts,
      pagination: {
        page,
        limit,
        hasMore: likedPosts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get user likes error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  like,
  unlike,
  getPostLikes: getPostLikesController,
  getUserLikes: getUserLikesController,
};
