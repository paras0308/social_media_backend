const { followUser, unfollowUser, getFollowing, getFollowers, getFollowCounts } = require("../models/follow");
const { findUsersByName, getUserProfile } = require("../models/user");
const logger = require("../utils/logger");

/**
 * Follow a user
 */
const follow = async (req, res) => {
  try {
    const { user_id } = req.params;
    const followerId = req.user.id;
    const followingId = parseInt(user_id);

    if (followerId === followingId) {
      return res.status(400).json({ error: "Cannot follow yourself" });
    }

    const success = await followUser(followerId, followingId);

    if (!success) {
      return res.status(400).json({ error: "Already following this user" });
    }

    logger.verbose(`User ${followerId} followed user ${followingId}`);
    res.json({ message: "User followed successfully" });
  } catch (error) {
    logger.critical("Follow user error:", error);
    
    // Handle foreign key constraint errors
    if (error.code === '23503') {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Unfollow a user
 */
const unfollow = async (req, res) => {
  try {
    const { user_id } = req.params;
    const followerId = req.user.id;
    const followingId = parseInt(user_id);

    const success = await unfollowUser(followerId, followingId);

    if (!success) {
      return res.status(400).json({ error: "Not following this user" });
    }

    logger.verbose(`User ${followerId} unfollowed user ${followingId}`);
    res.json({ message: "User unfollowed successfully" });
  } catch (error) {
    logger.critical("Unfollow user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get users that current user is following
 */
const getMyFollowing = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const following = await getFollowing(userId, limit, offset);

    res.json({
      following,
      pagination: {
        page,
        limit,
        hasMore: following.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get following error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get users that follow current user
 */
const getMyFollowers = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const followers = await getFollowers(userId, limit, offset);

    res.json({
      followers,
      pagination: {
        page,
        limit,
        hasMore: followers.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get followers error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get follow stats for current user
 */
const getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const stats = await getFollowCounts(userId);

    res.json({ stats });
  } catch (error) {
    logger.critical("Get stats error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Search users by name
 */
const search = async (req, res) => {
  try {
    const { q: searchTerm } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    if (!searchTerm) {
      return res.status(400).json({ error: "Search term is required" });
    }

    const users = await findUsersByName(searchTerm, limit, offset);

    res.json({
      users,
      searchTerm,
      pagination: {
        page,
        limit,
        hasMore: users.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Search users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get user profile by ID
 */
const getProfile = async (req, res) => {
  try {
    const { user_id } = req.params;
    const profile = await getUserProfile(parseInt(user_id));

    if (!profile) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: profile });
  } catch (error) {
    logger.critical("Get user profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get all users
 */
const getAllUsers = async (req, res) => {
  try {
    const { query } = require("../utils/database");
    const result = await query(
      "SELECT id, username, email, full_name, created_at FROM users ORDER BY id"
    );
    
    res.json({ users: result.rows });
  } catch (error) {
    logger.critical("Get all users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  follow,
  unfollow,
  getMyFollowing,
  getMyFollowers,
  getStats,
  search,
  getProfile,
  getAllUsers,
};
