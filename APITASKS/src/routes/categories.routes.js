const express = require('express');
const router = express.Router();
const { getCategories } = require('../controllers/categories.controller');

// GET /api/categories — public endpoint
router.get('/', getCategories);

module.exports = router;
