import { Question } from "../models/Question.js";

export const createQuestion = async (req, res, next) => {
  try {
    const { domain, difficulty, questionText, tags } = req.body;

    if (!domain || !difficulty || !questionText) {
      return res
        .status(400)
        .json({ message: "domain, difficulty and questionText are required" });
    }

    const question = await Question.create({
      domain: domain.toLowerCase(),
      difficulty: difficulty.toLowerCase(),
      questionText,
      tags,
    });

    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
};

export const getQuestions = async (req, res, next) => {
  try {
    const { domain, difficulty } = req.query;
    const filter = {};

    if (domain) filter.domain = domain.toLowerCase();
    if (difficulty) filter.difficulty = difficulty.toLowerCase();

    const questions = await Question.find(filter).sort({ createdAt: -1 });
    res.json({ questions });
  } catch (error) {
    next(error);
  }
};

