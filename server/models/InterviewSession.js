import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["system", "user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const interviewSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    domain: {
      type: String,
      required: true,
      enum: ["frontend", "backend", "dsa", "devops", "general", "other"],
      lowercase: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    conversationHistory: {
      type: [messageSchema],
      default: [],
    },
    // Structured per-answer data to compute average scores
    answers: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
        score: {
          type: Number,
          min: 0,
          max: 10,
          required: true,
        },
      },
    ],
    score: {
      type: Number,
      min: 0,
      max: 10,
    },
    feedback: {
      type: String,
    },
    strengths: {
      type: String,
    },
    weaknesses: {
      type: String,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

export const InterviewSession = mongoose.model(
  "InterviewSession",
  interviewSessionSchema
);

