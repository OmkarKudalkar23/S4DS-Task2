const submissionsInMemory = require("../data/submissions");
const hackathonsInMemory = require("../data/hackathons");
const SubmissionModel = require("../models/Submission");
const HackathonModel = require("../models/Hackathon");
const { getIsConnected } = require("../config/db");

// Helper function to check if the submission deadline has passed
const isDeadlinePassed = (hackathon) => {
  if (!hackathon) return false;
  // Checks deadline if available, or falls back to date
  const deadlineValue = hackathon.deadline || hackathon.date;
  if (!deadlineValue) return false;

  const deadlineDate = new Date(deadlineValue);
  // Ensure valid date parsing before comparison
  if (isNaN(deadlineDate.getTime())) return false;

  return new Date() > deadlineDate;
};

// Create a project submission
const createSubmission = async (req, res) => {
  try {
    const { hackathonId, teamName, projectName, githubUrl, demoUrl, description } = req.body;

    if (!hackathonId || !teamName || !projectName || !githubUrl || !description) {
      return res.status(400).json({
        message: "hackathonId, teamName, projectName, githubUrl, and description are required."
      });
    }

    const parsedHackathonId = parseInt(hackathonId, 10);

    if (getIsConnected()) {
      const hackathonExists = await HackathonModel.findOne({ id: parsedHackathonId });
      if (!hackathonExists) {
        return res.status(404).json({ message: "Associated hackathon does not exist." });
      }

      // Deadline validation check
      if (isDeadlinePassed(hackathonExists)) {
        return res.status(400).json({
          message: "Submission deadline has passed. Submissions are no longer accepted."
        });
      }

      const totalCount = await SubmissionModel.countDocuments();
      const newSubmission = await SubmissionModel.create({
        id: totalCount + 1,
        hackathonId: parsedHackathonId,
        teamName,
        projectName,
        githubUrl,
        demoUrl: demoUrl || "",
        description
      });

      return res.status(201).json({
        message: "Submission Successful",
        submission: newSubmission
      });
    }

    // Fallback to in-memory store
    const hackathon = hackathonsInMemory.find((h) => h.id === parsedHackathonId);
    if (!hackathon) {
      return res.status(404).json({ message: "Associated hackathon does not exist." });
    }

    // Deadline validation check
    if (isDeadlinePassed(hackathon)) {
      return res.status(400).json({
        message: "Submission deadline has passed. Submissions are no longer accepted."
      });
    }

    const newId = submissionsInMemory.length > 0 ? Math.max(...submissionsInMemory.map((s) => s.id)) + 1 : 1;

    const newSubmission = {
      id: newId,
      hackathonId: parsedHackathonId,
      teamName,
      projectName,
      githubUrl,
      demoUrl: demoUrl || "",
      description,
      submittedAt: new Date().toISOString()
    };

    submissionsInMemory.push(newSubmission);

    res.status(201).json({
      message: "Submission Successful",
      submission: newSubmission
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while processing submission." });
  }
};

// Read all submissions
const getAllSubmissions = async (req, res) => {
  try {
    if (getIsConnected()) {
      const dbSubmissions = await SubmissionModel.find();
      return res.status(200).json(dbSubmissions);
    }
    res.status(200).json(submissionsInMemory);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching submissions." });
  }
};

// Read submissions belonging to a specific hackathon
const getSubmissionsByHackathon = async (req, res) => {
  try {
    const hackathonId = parseInt(req.params.hackathonId, 10);

    if (getIsConnected()) {
      const dbSubmissions = await SubmissionModel.find({ hackathonId });
      return res.status(200).json(dbSubmissions);
    }

    const filtered = submissionsInMemory.filter((s) => s.hackathonId === hackathonId);
    res.status(200).json(filtered);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching hackathon submissions." });
  }
};

module.exports = {
  createSubmission,
  getAllSubmissions,
  getSubmissionsByHackathon
};
