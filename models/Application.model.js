const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    jobPosition: {
      type: String,
      required: [true, "Job position is required"],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    jobType: {
      type: String,
      enum: ["Internship", "Full-Time", "Part-Time", "Remote", "Contract"],
      default: "Full-Time",
    },
    status: {
      type: String,
      enum: ["Applied", "OA", "Interview", "Rejected", "Accepted"],
      default: "Applied",
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

// Index for faster search queries
applicationSchema.index({ userId: 1, createdAt: -1 });
applicationSchema.index({ companyName: "text", jobPosition: "text" });

module.exports = mongoose.model("Application", applicationSchema);
