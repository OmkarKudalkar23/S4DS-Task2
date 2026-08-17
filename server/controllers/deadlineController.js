const hackathonsInMemory = require("../data/hackathons");
const HackathonModel = require("../models/Hackathon");
const { getIsConnected } = require("../config/db");

exports.getDeadline = async (req, res) => {
  try {
    const hackathonId = 1; // Assuming hackathon ID 1 for now based on context

    if (getIsConnected()) {
      const dbHackathon = await HackathonModel.findOne({ id: hackathonId });
      if (dbHackathon) {
        return res.status(200).json({ deadline: dbHackathon.submissionDeadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() });
      }
    }

    const hackathon = hackathonsInMemory.find(h => h.id === hackathonId);
    if (!hackathon) {
      return res.status(404).json({ message: "Hackathon not found" });
    }
    res.status(200).json({ deadline: hackathon.submissionDeadline });
  } catch (error) {
    res.status(500).json({ message: "Error fetching deadline", error: error.message });
  }
};

exports.updateDeadline = async (req, res) => {
  try {
    const { newDeadline } = req.body;
    const hackathonId = 1;

    if (!newDeadline) {
      return res.status(400).json({ message: "newDeadline is required." });
    }

    if (getIsConnected()) {
      const updatedHackathon = await HackathonModel.findOneAndUpdate(
        { id: hackathonId },
        { $set: { submissionDeadline: newDeadline } },
        { new: true, strict: false }
      );
      if (updatedHackathon) {
        return res.status(200).json({ 
          message: "Deadline updated successfully", 
          deadline: updatedHackathon.submissionDeadline 
        });
      }
    }

    const hackathonIndex = hackathonsInMemory.findIndex(h => h.id === hackathonId);
    if (hackathonIndex === -1) {
      return res.status(404).json({ message: "Hackathon not found" });
    }

    hackathonsInMemory[hackathonIndex].submissionDeadline = newDeadline;
    res.status(200).json({ 
      message: "Deadline updated successfully", 
      deadline: hackathonsInMemory[hackathonIndex].submissionDeadline 
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating deadline", error: error.message });
  }
};
