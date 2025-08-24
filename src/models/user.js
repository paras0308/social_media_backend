const { query } = require("../utils/database");
const bcrypt = require("bcryptjs");

/**
 * User model for database operations
 */

/**
 * Create a new user
 * @param {Object} userData - User data
 * @returns {Promise<Object>} Created user
 */
const createUser = async ({ username, email, password, full_name }) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await query(
    `INSERT INTO users (username, email, password_hash, full_name, created_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id, username, email, full_name, created_at`,
    [username, email, hashedPassword, full_name],
  );

  return result.rows[0];
};

/**
 * Find user by username
 * @param {string} username - Username to search for
 * @returns {Promise<Object|null>} User object or null
 */
const getUserByUsername = async (username) => {
  const result = await query("SELECT * FROM users WHERE username = $1", [
    username,
  ]);

  return result.rows[0] || null;
};

/**
 * Find user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} User object or null
 */
const getUserById = async (id) => {
  const result = await query(
    "SELECT id, username, email, full_name, created_at FROM users WHERE id = $1",
    [id],
  );

  return result.rows[0] || null;
};

/**
 * Verify user password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password from database
 * @returns {Promise<boolean>} Password match result
 */
const verifyPassword = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

/**
 * Find users by name (search functionality)
 * @param {string} searchTerm - Search term for username or full name
 * @param {number} limit - Number of users to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of matching users
 */
const findUsersByName = async (searchTerm, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT id, username, full_name, created_at
     FROM users
     WHERE username ILIKE $1 OR full_name ILIKE $1
     ORDER BY username
     LIMIT $2 OFFSET $3`,
    [`%${searchTerm}%`, limit, offset]
  );

  return result.rows;
};

/**
 * Get user profile with follower/following counts
 * @param {number} userId - User ID
 * @returns {Promise<Object|null>} User profile with counts
 */
const getUserProfile = async (userId) => {
  const result = await query(
    `SELECT 
       u.id, u.username, u.email, u.full_name, u.created_at,
       (SELECT COUNT(*) FROM follows WHERE following_id = u.id) as followers_count,
       (SELECT COUNT(*) FROM follows WHERE follower_id = u.id) as following_count
     FROM users u
     WHERE u.id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};

/**
 * Update user profile
 * @param {number} userId - User ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object|null>} Updated user profile
 */
const updateUserProfile = async (userId, { full_name, email }) => {
  const result = await query(
    `UPDATE users 
     SET full_name = COALESCE($2, full_name),
         email = COALESCE($3, email)
     WHERE id = $1
     RETURNING id, username, email, full_name, created_at`,
    [userId, full_name, email]
  );

  return result.rows[0] || null;
};

module.exports = {
  createUser,
  getUserByUsername,
  getUserById,
  verifyPassword,
  findUsersByName,
  getUserProfile,
  updateUserProfile,
};
