import express from "express";
import {
  startInterview,
  answerQuestion,
  getHistory,
  getInterviewById,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/start", protect, startInterview);
router.post("/answer", protect, answerQuestion);
router.get("/history", protect, getHistory);
router.get("/:id", protect, getInterviewById);

export default router;

