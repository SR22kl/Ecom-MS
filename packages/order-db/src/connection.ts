import mongoose from "mongoose";

export const connectToOrderDB = async () => {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not defined in the environment variables");
  }
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
};
