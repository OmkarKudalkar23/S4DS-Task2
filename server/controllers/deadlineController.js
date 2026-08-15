
const hackathonsInMemory = require("../data/hackathons");
const HackathonModel = require("../models/Hackathon");
const { getIsConnected } = require("../config/db");

// Helper: find a hackathon in whichever store is active
const findHackathon = async (hackathonId) => {
  if (getIsConnected()) {
    return await HackathonModel.findOne({ id: hackathonId });
  }
  return hackathonsInMemory.find((h) => h.id === hackathonId);
};

// Read the submission deadline for a hackathon
const getDeadline = async (req, res) => {
  try {
    const hackathonId = parseInt(req.params.hackathonId, 10);
    const hackathon = await findHackathon(hackathonId);

    if (!hackathon) {
      return res.status(404).json({ message: "Hackathon not found." });
    }

    const deadline = hackathon.submissionDeadline || null;
    const isClosed = deadline ? new Date() > new Date(deadline) : false;

    res.status(200).json({ hackathonId, submissionDeadline: deadline, isClosed });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching deadline." });
  }
};

// Set or update the submission deadline for a hackathon
const updateDeadline = async (req, res) => {
  try {
    const hackathonId = parseInt(req.params.hackathonId, 10);
    const { submissionDeadline } = req.body;

    if (!submissionDeadline) {
      return res.status(400).json({ message: "submissionDeadline is required." });
    }

    if (isNaN(new Date(submissionDeadline).getTime())) {
      return res.status(400).json({ message: "submissionDeadline must be a valid date." });
    }

    if (getIsConnected()) {
      const updated = await HackathonModel.findOneAndUpdate(
        { id: hackathonId },
        { $set: { submissionDeadline } },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ message: "Hackathon not found." });
      }
      return res.status(200).json({ message: "Deadline updated successfully.", hackathon: updated });
    }

    const index = hackathonsInMemory.findIndex((h) => h.id === hackathonId);
    if (index === -1) {
      return res.status(404).json({ message: "Hackathon not found." });
    }

    hackathonsInMemory[index].submissionDeadline = submissionDeadline;
    res.status(200).json({
      message: "Deadline updated successfully.",
      hackathon: hackathonsInMemory[index]
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating deadline." });
  }
};

module.exports = { getDeadline, updateDeadline };