const express = require("express");
const router = express.Router();
const {
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  getSubmissionsByHackathon
} = require("../controllers/submissionController");

// Submission routes
router.post("/", createSubmission);
router.get("/", getAllSubmissions);
router.get("/single/:id", getSubmissionById);
router.get("/:hackathonId", getSubmissionsByHackathon);

module.exports = router;
