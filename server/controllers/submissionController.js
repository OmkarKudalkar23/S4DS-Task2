const submissionsInMemory = require("../data/submissions");
const hackathonsInMemory = require("../data/hackathons");
const SubmissionModel = require("../models/Submission");
const HackathonModel = require("../models/Hackathon");
const { getIsConnected } = require("../config/db");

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

    let currentHackathon;
    if (getIsConnected()) {
      currentHackathon = await HackathonModel.findOne({ id: parsedHackathonId });
    } else {
      currentHackathon = hackathonsInMemory.find((h) => h.id === parsedHackathonId);
    }

    if (!currentHackathon) {
      return res.status(404).json({ message: "Associated hackathon does not exist." });
    }

    // SECURITY: Reject if the current time is strictly after the deadline
    const currentTime = new Date();
    // Use the hackathon's submission deadline, or default to a far future date if undefined
    const deadlineTime = currentHackathon.submissionDeadline 
      ? new Date(currentHackathon.submissionDeadline) 
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    if (currentTime > deadlineTime) {
      return res.status(403).json({ 
        message: "Submission rejected. The deadline for this hackathon has passed." 
      });
    }

    if (getIsConnected()) {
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
