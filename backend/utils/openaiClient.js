import { GoogleGenerativeAI } from "@google/generative-ai";

export let gemini = null;

if (!process.env.GEMINI_API_KEY) {
  console.warn("GEMINI_API_KEY is not set. AI interview features will not work.");
} else {
  gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

export const SYSTEM_INTERVIEWER_PROMPT =
  "You are a senior technical interviewer with 10+ years experience. Conduct a professional mock technical interview. Ask one question at a time. After receiving an answer, evaluate it strictly and provide structured feedback.";

export const buildEvaluationPrompt = (question, answer, domain, difficulty) => {
  return `You are an expert technical interviewer.

Evaluate the candidate's answer strictly.

Return ONLY valid JSON:
{
  "score": number (0-10),
  "strengths": ["point1"],
  "weaknesses": ["point1"],
  "improvements": ["point1"]
}

Candidate answer:
${answer}`;
};

