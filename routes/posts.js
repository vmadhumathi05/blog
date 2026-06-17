// routes/posts.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// Middleware to ensure user is logged in
function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized' });
}

// Create a new post
router.post('/', isAuthenticated, (req, res) => {
  const { title, content } = req.body;
  const userId = req.session.userId;
  const sql = `INSERT INTO posts (user_id, title, content) VALUES (?,?,?)`;
  db.run(sql, [userId, title, content], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, title, content });
  });
});

// Get all posts (public)
router.get('/', (req, res) => {
  const sql = `SELECT p.id, p.title, p.content, p.created_at, u.username FROM posts p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC`;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get a single post by id (public)
router.get('/:id', (req, res) => {
  const sql = `SELECT p.id, p.title, p.content, p.created_at, u.username FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?`;
  db.get(sql, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Post not found' });
    res.json(row);
  });
});

// Update a post (owner only)
router.put('/:id', isAuthenticated, (req, res) => {
  const { title, content } = req.body;
  const userId = req.session.userId;
  const sql = `UPDATE posts SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`;
  db.run(sql, [title, content, req.params.id, userId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(403).json({ error: 'Not allowed or post not found' });
    res.json({ success: true });
  });
});

// Delete a post (owner only)
router.delete('/:id', isAuthenticated, (req, res) => {
  const userId = req.session.userId;
  const sql = `DELETE FROM posts WHERE id = ? AND user_id = ?`;
  db.run(sql, [req.params.id, userId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(403).json({ error: 'Not allowed or post not found' });
    res.json({ success: true });
  });
});

module.exports = router;
