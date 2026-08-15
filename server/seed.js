require("dotenv").config();
const mongoose = require("mongoose");

const { connectDB } = require("./config/db");
const HackathonModel = require("./models/Hackathon");
const hackathons = require("./data/hackathons");

// Loads the starter hackathons into MongoDB.
// Run with: npm run seed
const seed = async () => {
  const connected = await connectDB();

  if (!connected) {
    console.error("❌ Cannot seed: MONGO_URI is missing or the connection failed.");
    process.exit(1);
  }

  try {
    await HackathonModel.deleteMany({});
    const inserted = await HackathonModel.insertMany(hackathons);
    console.log(`✅ Seeded ${inserted.length} hackathons into MongoDB.`);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();