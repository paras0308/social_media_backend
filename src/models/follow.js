const { query } = require("../utils/database");

/**
 * Follow model for managing user relationships
 */

/**
 * Follow a user
 * @param {number} followerId - ID of user doing the following
 * @param {number} followingId - ID of user being followed
 * @returns {Promise<boolean>} Success status
 */
const followUser = async (followerId, followingId) => {
  if (followerId === followingId) {
    throw new Error("Cannot follow yourself");
  }

  const result = await query(
    `INSERT INTO follows (follower_id, following_id, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (follower_id, following_id) DO NOTHING
     RETURNING *`,
    [followerId, followingId]
  );

  return result.rowCount > 0;
};

/**
 * Unfollow a user
 * @param {number} followerId - ID of user doing the unfollowing
 * @param {number} followingId - ID of user being unfollowed
 * @returns {Promise<boolean>} Success status
 */
const unfollowUser = async (followerId, followingId) => {
  const result = await query(
    "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
    [followerId, followingId]
  );

  return result.rowCount > 0;
};

/**
 * Get users that a user is following
 * @param {number} userId - User ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of users being followed
 */
const getFollowing = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT u.id, u.username, u.full_name, f.created_at as followed_at
     FROM follows f
     JOIN users u ON f.following_id = u.id
     WHERE f.follower_id = $1
     ORDER BY f.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Get users that follow a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of results to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of followers
 */
const getFollowers = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT u.id, u.username, u.full_name, f.created_at as followed_at
     FROM follows f
     JOIN users u ON f.follower_id = u.id
     WHERE f.following_id = $1
     ORDER BY f.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Get follow counts for a user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Object with followers and following counts
 */
const getFollowCounts = async (userId) => {
  const result = await query(
    `SELECT 
       (SELECT COUNT(*) FROM follows WHERE following_id = $1) as followers_count,
       (SELECT COUNT(*) FROM follows WHERE follower_id = $1) as following_count`,
    [userId]
  );

  return result.rows[0];
};

module.exports = {
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  getFollowCounts,
};
