import express from "express";
import { createQuestion, getQuestions } from "../controllers/questionController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, adminOnly, createQuestion);
router.get("/", protect, adminOnly, getQuestions);

export default router;

