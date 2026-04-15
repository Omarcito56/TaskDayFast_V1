const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getNotes, createNote } = require('../controllers/notes.controller');

// All notes routes require authentication
router.use(authMiddleware);

// GET /api/notes
router.get('/', getNotes);

// POST /api/notes
router.post('/', createNote);

module.exports = router;
