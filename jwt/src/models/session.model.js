import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: String,
      ref: "users",
      required: [true, "User ism required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "Refresh token is required"],
    },
    ip: { type: String, required: [true, "IP is required"] },
    userAgent: {
      type: String,
      required: [true, "User agent is required"],
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const sessionModel = mongoose.model("sessions", sessionSchema);

export default sessionModel;
