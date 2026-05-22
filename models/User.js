import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  userId: Number,
  username: String,
  firstName: String,

  referrals: { type: Number, default: 0 },
  referredBy: Number,

  rewarded: { type: Boolean, default: false },
  lastRewardType: String,

  joined: { type: Boolean, default: false }
});

export const User = mongoose.model("User", userSchema);
