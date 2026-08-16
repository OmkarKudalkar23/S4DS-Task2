const mongoose = require("mongoose");

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri || uri.trim() === "") {
    console.log("ℹ️ MONGO_URI is not set in .env file. Running backend with in-memory fallback.");
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Seed initial hackathons into MongoDB if collection is empty
    const Hackathon = require("../models/Hackathon");
    const initialHackathons = require("../data/hackathons");
    const count = await Hackathon.countDocuments();
    if (count === 0) {
      await Hackathon.insertMany(initialHackathons);
      console.log("🌱 Seeded initial hackathons into MongoDB!");
    }

    return true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log("⚠️ Fallback to in-memory store active.");
    return false;
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
