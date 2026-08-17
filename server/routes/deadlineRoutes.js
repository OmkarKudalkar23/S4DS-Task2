const express = require('express');
const router = express.Router();
const deadlineController = require('../controllers/deadlineController');

// GET /api/deadline
router.get('/', deadlineController.getDeadline);

// PUT /api/deadline
router.put('/', deadlineController.updateDeadline);

module.exports = router;
