import { InterviewSession } from "../models/InterviewSession.js";
import { gemini, SYSTEM_INTERVIEWER_PROMPT, buildEvaluationPrompt } from "../utils/openaiClient.js";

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

    // Build first question using Gemini
    const prompt = `${SYSTEM_INTERVIEWER_PROMPT}\n\nStart a mock technical interview in the ${normalizedDomain} domain at ${normalizedDifficulty} difficulty. Ask the first question only. Do not include any evaluation yet.`;

    let firstQuestion = "Tell me about a recent technical challenge you worked on.";

    if (process.env.GEMINI_API_KEY && gemini) {
      try {
        const model = gemini.getGenerativeModel({ 
          model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
        });
        const result = await model.generateContent(prompt, {
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 250,
          },
        });
        const response = result.response;
        firstQuestion = response.text().trim() || firstQuestion;
      } catch (error) {
        console.error("Gemini API error:", error.message);
      }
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

    const fallbackEvaluation = {
      score: 5,
      strengths: ["You provided a reasonable answer."],
      weaknesses: ["The answer could include more technical depth and concrete examples."],
      improvements: [
        "Explain your reasoning step by step and reference specific tools, concepts, or data structures where appropriate.",
      ],
    };

    const geminiApiKeyPresent = Boolean(process.env.GEMINI_API_KEY);
    const modelName = "gemini-1.5-flash";
    let evaluationJson = null;
    let usedFallback = false;

    if (geminiApiKeyPresent && gemini) {
      try {
        const model = gemini.getGenerativeModel({
          model: "gemini-1.5-flash",
        });
        const fullPrompt = `${SYSTEM_INTERVIEWER_PROMPT}\n\n${evalPrompt}`;
        console.log("[Gemini][evaluate] Prompt sent:", fullPrompt);
        console.log("[Gemini][evaluate] Using model:", modelName);
        console.log("[Gemini][evaluate] GEMINI_API_KEY present:", geminiApiKeyPresent);

        const result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 400,
          },
        });

        const response = await result.response;
        const raw = response.text()?.trim() || "";
        console.log("[Gemini][evaluate] Raw response:", raw);

        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : raw;

        try {
          evaluationJson = JSON.parse(jsonStr);
          console.log("[Gemini][evaluate] Parsed JSON:", evaluationJson);
        } catch (err) {
          console.error("[Gemini][evaluate] JSON parse error:", err.message);
          return res.status(502).json({
            message: "Gemini returned invalid JSON. Check backend logs for raw response.",
          });
        }
      } catch (error) {
        console.error("Gemini API error:", error.message);
        usedFallback = true;
      }
    } else {
      console.warn("[Gemini][evaluate] API key or client unavailable. Using fallback.");
      usedFallback = true;
    }

    if (usedFallback) {
      evaluationJson = fallbackEvaluation;
      console.log("[Gemini][evaluate] Parsed JSON (fallback):", evaluationJson);
    }

    const numericScore = Math.min(10, Math.max(0, Number(evaluationJson?.score ?? 0)));

    const strengths = Array.isArray(evaluationJson?.strengths)
      ? evaluationJson.strengths
      : [String(evaluationJson?.strengths || "")].filter(Boolean);
    const weaknesses = Array.isArray(evaluationJson?.weaknesses)
      ? evaluationJson.weaknesses
      : [String(evaluationJson?.weaknesses || "")].filter(Boolean);
    const improvements = Array.isArray(evaluationJson?.improvements)
      ? evaluationJson.improvements
      : [String(evaluationJson?.improvements || "")].filter(Boolean);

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
    session.feedback = improvements.join(" ");
    session.strengths = strengths.join(" ");
    session.weaknesses = weaknesses.join(" ");

    // Append to conversation history
    history.push({ role: "user", content: answer });
    const feedbackText = `Score: ${numericScore}/10\n\nStrengths:\n- ${strengths.join("\n- ")}\n\nWeaknesses:\n- ${weaknesses.join("\n- ")}\n\nImprovements:\n- ${improvements.join("\n- ")}`;
    history.push({ role: "assistant", content: feedbackText });

    await session.save();

    res.json({
      score: numericScore,
      strengths,
      weaknesses,
      improvements,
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

