import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);

// MongoDB connection establis করা নিশ্চিত করুন
await client.connect();

const db = client.db("bookNook");

export const auth = betterAuth({
  database: mongodbAdapter(db), // ⚠️ standalone MongoDB-তে client দেবেন না
  secret: process.env.BETTER_AUTH_SECRET!, // ⚠️ অবশ্যই প্রয়োজন
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // অ্যাসাইনমেন্টের নির্দেশনা অনুযায়ী
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
});