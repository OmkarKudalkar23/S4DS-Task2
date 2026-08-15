const express = require("express");
const router = express.Router();
const { getDeadline, updateDeadline } = require("../controllers/deadlineController");

// Submission deadline routes
router.get("/:hackathonId", getDeadline);
router.put("/:hackathonId", updateDeadline);

module.exports = router;