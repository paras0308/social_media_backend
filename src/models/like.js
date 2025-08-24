const { query } = require("../utils/database");

/**
 * Like model for managing post likes
 */

/**
 * Like a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} Success status
 */
const likePost = async (userId, postId) => {
  const result = await query(
    `INSERT INTO likes (user_id, post_id, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (user_id, post_id) DO NOTHING
     RETURNING *`,
    [userId, postId]
  );

  return result.rowCount > 0;
};

/**
 * Unlike a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} Success status
 */
const unlikePost = async (userId, postId) => {
  const result = await query(
    "DELETE FROM likes WHERE user_id = $1 AND post_id = $2",
    [userId, postId]
  );

  return result.rowCount > 0;
};

/**
 * Get likes for a post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of likes to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of likes with user info
 */
const getPostLikes = async (postId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT l.*, u.username, u.full_name
     FROM likes l
     JOIN users u ON l.user_id = u.id
     WHERE l.post_id = $1
     ORDER BY l.created_at DESC
     LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );

  return result.rows;
};

/**
 * Get posts liked by a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of liked posts
 */
const getUserLikes = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT p.*, u.username, u.full_name, l.created_at as liked_at
     FROM likes l
     JOIN posts p ON l.post_id = p.id
     JOIN users u ON p.user_id = u.id
     WHERE l.user_id = $1
     ORDER BY l.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Check if user has liked a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} Whether user has liked the post
 */
const hasUserLikedPost = async (userId, postId) => {
  const result = await query(
    "SELECT 1 FROM likes WHERE user_id = $1 AND post_id = $2",
    [userId, postId]
  );

  return result.rowCount > 0;
};

module.exports = {
  likePost,
  unlikePost,
  getPostLikes,
  getUserLikes,
  hasUserLikedPost,
};
