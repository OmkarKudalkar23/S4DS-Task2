require("dotenv").config();
const mongoose = require("mongoose");
const HackathonModel = require("./models/Hackathon");
const hackathonsInMemory = require("./data/hackathons");

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    await HackathonModel.deleteMany({});
    console.log("Cleared existing hackathons collection.");

    await HackathonModel.insertMany(hackathonsInMemory);
    console.log(`Seeded ${hackathonsInMemory.length} hackathons successfully.`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seed();