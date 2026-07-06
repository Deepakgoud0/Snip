import mongoose from "mongoose";

export async function connectMongo(uri: string): Promise<void> {
  mongoose.connection.on("connected", () => console.log("✓ MongoDB connected"));
  mongoose.connection.on("error", (err) =>
    console.error("MongoDB error:", err.message),
  );
  await mongoose.connect(uri);
}
