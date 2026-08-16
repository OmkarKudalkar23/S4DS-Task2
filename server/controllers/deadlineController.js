const hackathonsInMemory = require("../data/hackathons");
const HackathonModel = require("../models/Hackathon");
const { getIsConnected } = require("../config/db");

// Update submission deadline for a hackathon
const updateDeadline = async (req, res) => {
  try {
    const hackathonId = parseInt(req.params.id, 10);
    const { deadline } = req.body;

    if (deadline === undefined || deadline === null || (typeof deadline === "string" && deadline.trim() === "")) {
      return res.status(400).json({ message: "Submission deadline is required." });
    }

    const parsedDate = new Date(deadline);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid date format for submission deadline." });
    }

    if (parsedDate <= new Date()) {
      return res.status(400).json({ message: "Submission deadline cannot be in the past." });
    }

    const isoDeadline = parsedDate.toISOString();

    if (getIsConnected()) {
      const updatedHackathon = await HackathonModel.findOneAndUpdate(
        { id: hackathonId },
        { $set: { deadline: isoDeadline } },
        { new: true }
      );

      if (!updatedHackathon) {
        return res.status(404).json({ message: "Hackathon not found." });
      }

      return res.status(200).json({
        message: "Submission deadline updated successfully.",
        hackathon: updatedHackathon
      });
    }

    // Fallback to in-memory store
    const hackathonIndex = hackathonsInMemory.findIndex((h) => h.id === hackathonId);
    if (hackathonIndex === -1) {
      return res.status(404).json({ message: "Hackathon not found." });
    }

    hackathonsInMemory[hackathonIndex].deadline = isoDeadline;

    return res.status(200).json({
      message: "Submission deadline updated successfully.",
      hackathon: hackathonsInMemory[hackathonIndex]
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error while updating submission deadline." });
  }
};

module.exports = {
  updateDeadline
};
