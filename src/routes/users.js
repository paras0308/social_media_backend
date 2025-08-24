const express = require("express");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const {
  follow,
  unfollow,
  getMyFollowing,
  getMyFollowers,
  getStats,
  search,
  getProfile,
  getAllUsers,
} = require("../controllers/users");

const router = express.Router();

/**
 * User-related routes
 */

// GET /api/users - Get all users (must come first)
router.get("/", optionalAuth, getAllUsers);

// GET /api/users/following - Get users that current user follows
router.get("/following", authenticateToken, getMyFollowing);

// GET /api/users/followers - Get users that follow current user
router.get("/followers", authenticateToken, getMyFollowers);

// GET /api/users/stats - Get follow stats for current user
router.get("/stats", authenticateToken, getStats);

// GET /api/users/search - Find users by name
router.get("/search", optionalAuth, search);

// POST /api/users/follow/:user_id - Follow a user
router.post("/follow/:user_id", authenticateToken, follow);

// DELETE /api/users/unfollow/:user_id - Unfollow a user
router.delete("/unfollow/:user_id", authenticateToken, unfollow);

// GET /api/users/:user_id - Get user profile by ID
router.get("/:user_id", optionalAuth, getProfile);

module.exports = router;
