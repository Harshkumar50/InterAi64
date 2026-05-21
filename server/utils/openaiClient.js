import OpenAI from "openai";

export let openai = null;

if (!process.env.OPENAI_API_KEY) {
  console.warn("OPENAI_API_KEY is not set. AI interview features will not work.");
} else {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export const SYSTEM_INTERVIEWER_PROMPT =
  "You are a senior technical interviewer with 10+ years experience. Conduct a professional mock technical interview. Ask one question at a time. After receiving an answer, evaluate it strictly and provide structured feedback.";

export const buildEvaluationPrompt = (question, answer, domain, difficulty) => {
  return `
You are evaluating a candidate's answer in a mock ${domain} interview at ${difficulty} difficulty.

Question:
${question}

Candidate's answer:
${answer}

Evaluate the candidate's answer based on:
- Technical accuracy (0-4)
- Depth of explanation (0-2)
- Clarity (0-2)
- Problem-solving approach (0-2)

Return response in strict JSON format with these fields:
{
  "score": number, // 0-10
  "strengths": "string describing key strengths",
  "weaknesses": "string describing key weaknesses",
  "improvements": "string with actionable suggestions",
  "nextQuestion": "string with the next interview question"
}

Important:
- Respond with JSON only, no backticks, no markdown.
- Ensure the JSON is valid and parsable.
`;
};

