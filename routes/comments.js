// routes/comments.js
const express = require('express');
const router = express.Router({ mergeParams: true }); // merge params to access :postId
const db = require('../db');

// Middleware to ensure user is logged in for creating comments
function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

// Get comments for a post (public)
router.get('/posts/:postId/comments', (req, res) => {
  const sql = `SELECT c.id, c.content, c.created_at, u.username FROM comments c JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC`;
  db.all(sql, [req.params.postId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a comment to a post (authenticated)
router.post('/posts/:postId/comments', isAuthenticated, (req, res) => {
  const { content } = req.body;
  const userId = req.session.userId;
  const postId = req.params.postId;
  const sql = `INSERT INTO comments (post_id, user_id, content) VALUES (?,?,?)`;
  db.run(sql, [postId, userId, content], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, content, postId, userId });
  });
});

module.exports = router;
