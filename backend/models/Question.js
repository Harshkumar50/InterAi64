import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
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
    questionText: {
      type: String,
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Question = mongoose.model("Question", questionSchema);

