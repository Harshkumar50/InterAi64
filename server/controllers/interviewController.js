import { InterviewSession } from "../models/InterviewSession.js";
import { openai, SYSTEM_INTERVIEWER_PROMPT, buildEvaluationPrompt } from "../utils/openaiClient.js";

const SUPPORTED_DOMAINS = ["frontend", "backend", "dsa", "devops", "general", "other"];
const SUPPORTED_DIFFICULTIES = ["easy", "medium", "hard"];

export const startInterview = async (req, res, next) => {
  try {
    const { domain, difficulty } = req.body;

    if (!domain || !difficulty) {
      return res.status(400).json({ message: "Domain and difficulty are required" });
    }

    if (!SUPPORTED_DOMAINS.includes(domain.toLowerCase())) {
      return res.status(400).json({ message: "Unsupported domain" });
    }

    if (!SUPPORTED_DIFFICULTIES.includes(difficulty.toLowerCase())) {
      return res.status(400).json({ message: "Unsupported difficulty" });
    }

    const normalizedDomain = domain.toLowerCase();
    const normalizedDifficulty = difficulty.toLowerCase();

    // Build first question using OpenAI
    const messages = [
      { role: "system", content: SYSTEM_INTERVIEWER_PROMPT },
      {
        role: "user",
        content: `Start a mock technical interview in the ${normalizedDomain} domain at ${normalizedDifficulty} difficulty. Ask the first question only. Do not include any evaluation yet.`,
      },
    ];

    let firstQuestion = "Tell me about a recent technical challenge you worked on.";

    if (process.env.OPENAI_API_KEY) {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages,
        temperature: 0.7,
        max_tokens: 250,
      });

      firstQuestion = completion.choices[0]?.message?.content?.trim() || firstQuestion;
    }

    const session = await InterviewSession.create({
      user: req.user._id,
      domain: normalizedDomain,
      difficulty: normalizedDifficulty,
      conversationHistory: [
        { role: "system", content: SYSTEM_INTERVIEWER_PROMPT },
        { role: "assistant", content: firstQuestion },
      ],
    });

    res.status(201).json({
      sessionId: session._id,
      firstQuestion,
      session,
    });
  } catch (error) {
    next(error);
  }
};

export const answerQuestion = async (req, res, next) => {
  try {
    const { sessionId, answer } = req.body;

    if (!sessionId || !answer) {
      return res.status(400).json({ message: "sessionId and answer are required" });
    }

    const session = await InterviewSession.findOne({
      _id: sessionId,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: "Interview session not found" });
    }

    const history = session.conversationHistory;
    const lastAssistantMessage = [...history].reverse().find((m) => m.role === "assistant");
    const lastQuestion = lastAssistantMessage?.content || "Previous interview question";

    const evalPrompt = buildEvaluationPrompt(
      lastQuestion,
      answer,
      session.domain,
      session.difficulty
    );

    let evaluationJson = {
      score: 5,
      strengths: "You provided a reasonable answer.",
      weaknesses: "The answer could include more technical depth and concrete examples.",
      improvements: "Explain your reasoning step by step and reference specific tools, concepts, or data structures where appropriate.",
      nextQuestion: "Can you walk me through a challenging bug you fixed recently and how you approached it?",
    };

    if (process.env.OPENAI_API_KEY) {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_INTERVIEWER_PROMPT },
          { role: "user", content: evalPrompt },
        ],
        temperature: 0.2,
        max_tokens: 400,
      });

      const raw = completion.choices[0]?.message?.content?.trim();
      try {
        evaluationJson = JSON.parse(raw);
      } catch (err) {
        console.warn("Failed to parse OpenAI JSON, using fallback.", err.message);
      }
    }

    const numericScore = Math.min(
      10,
      Math.max(0, Number(evaluationJson.score) || evaluationJson.score || 0)
    );

    // Update structured answers array
    session.answers = session.answers || [];
    session.answers.push({
      question: lastQuestion,
      answer,
      score: numericScore,
    });

    // Compute average score across answers
    const totalScore = session.answers.reduce((sum, a) => sum + (a.score || 0), 0);
    const avgScore = session.answers.length ? totalScore / session.answers.length : numericScore;

    session.score = Number(avgScore.toFixed(2));
    session.feedback = evaluationJson.improvements || evaluationJson.feedback || "";
    session.strengths = evaluationJson.strengths || "";
    session.weaknesses = evaluationJson.weaknesses || "";

    // Append to conversation history
    history.push({ role: "user", content: answer });
    const feedbackText = `Score: ${numericScore}/10\n\nStrengths:\n${evaluationJson.strengths}\n\nWeaknesses:\n${evaluationJson.weaknesses}\n\nImprovements:\n${evaluationJson.improvements}\n\nNext question:\n${evaluationJson.nextQuestion}`;
    history.push({ role: "assistant", content: feedbackText });

    await session.save();

    res.json({
      score: numericScore,
      strengths: evaluationJson.strengths,
      weaknesses: evaluationJson.weaknesses,
      improvements: evaluationJson.improvements,
      nextQuestion: evaluationJson.nextQuestion,
      session,
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const sessions = await InterviewSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select("-conversationHistory");
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
};

export const getInterviewById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await InterviewSession.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ message: "Interview session not found" });
    }

    res.json({ session });
  } catch (error) {
    next(error);
  }
};

