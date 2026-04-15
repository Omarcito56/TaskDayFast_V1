const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/tasks.controller');

// All task routes require authentication
router.use(authMiddleware);

// GET /api/tasks?date=YYYY-MM-DD
router.get('/', getTasks);

// POST /api/tasks
router.post('/', createTask);

// PUT /api/tasks/:id
router.put('/:id', updateTask);

// DELETE /api/tasks/:id
router.delete('/:id', deleteTask);

module.exports = router;
