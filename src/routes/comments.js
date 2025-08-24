const express = require("express");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const { validateRequest } = require("../utils/validation");
const { create, update, remove, getByPost } = require("../controllers/comments");

const router = express.Router();

/**
 * Comments routes
 */

// Comment validation schema
const commentSchema = {
  type: "object",
  properties: {
    post_id: { type: "integer", minimum: 1 },
    content: { type: "string", minLength: 1, maxLength: 1000 },
  },
  required: ["post_id", "content"],
  additionalProperties: false,
};

const updateCommentSchema = {
  type: "object",
  properties: {
    content: { type: "string", minLength: 1, maxLength: 1000 },
  },
  required: ["content"],
  additionalProperties: false,
};

// POST /api/comments - Create a comment on a post
router.post("/", authenticateToken, validateRequest(commentSchema), create);

// PUT /api/comments/:comment_id - Update a comment
router.put("/:comment_id", authenticateToken, validateRequest(updateCommentSchema), update);

// DELETE /api/comments/:comment_id - Delete a comment
router.delete("/:comment_id", authenticateToken, remove);

// GET /api/comments/post/:post_id - Get comments for a post
router.get("/post/:post_id", optionalAuth, getByPost);

module.exports = router;
