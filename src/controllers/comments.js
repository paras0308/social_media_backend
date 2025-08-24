const { createComment, updateComment, deleteComment, getPostComments } = require("../models/comment");
const logger = require("../utils/logger");

/**
 * Create a comment on a post
 */
const create = async (req, res) => {
  try {
    const { post_id, content } = req.validatedData;
    const userId = req.user.id;

    const comment = await createComment({
      user_id: userId,
      post_id: parseInt(post_id),
      content,
    });

    logger.verbose(`User ${userId} commented on post ${post_id}`);

    res.status(201).json({
      message: "Comment created successfully",
      comment,
    });
  } catch (error) {
    logger.critical("Create comment error:", error);
    
    // Handle foreign key constraint errors
    if (error.code === '23503') {
      return res.status(404).json({ error: "Post not found" });
    }
    
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Update a comment
 */
const update = async (req, res) => {
  try {
    const { comment_id } = req.params;
    const { content } = req.validatedData;
    const userId = req.user.id;

    const comment = await updateComment(parseInt(comment_id), userId, content);

    if (!comment) {
      return res.status(404).json({ error: "Comment not found or unauthorized" });
    }

    logger.verbose(`User ${userId} updated comment ${comment_id}`);

    res.json({
      message: "Comment updated successfully",
      comment,
    });
  } catch (error) {
    logger.critical("Update comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Delete a comment
 */
const remove = async (req, res) => {
  try {
    const { comment_id } = req.params;
    const userId = req.user.id;

    const success = await deleteComment(parseInt(comment_id), userId);

    if (!success) {
      return res.status(404).json({ error: "Comment not found or unauthorized" });
    }

    logger.verbose(`User ${userId} deleted comment ${comment_id}`);

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    logger.critical("Delete comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get comments for a post
 */
const getByPost = async (req, res) => {
  try {
    const { post_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const comments = await getPostComments(parseInt(post_id), limit, offset);

    res.json({
      comments,
      pagination: {
        page,
        limit,
        hasMore: comments.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get post comments error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  create,
  update,
  remove,
  getByPost,
};
