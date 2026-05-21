import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ChatMessage from "../components/ChatMessage.jsx";
import ChatInput from "../components/ChatInput.jsx";
import { useInterview } from "../hooks/useInterview.js";
import api from "../services/api.js";

export default function InterviewPage() {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { currentSession, setCurrentSession } = useInterview();

  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const scrollRef = useRef(null);

  const firstQuestion =
    location.state?.firstQuestion || currentSession?.firstQuestion || "Loading question...";

  useEffect(() => {
    setMessages([{ role: "assistant", content: firstQuestion }]);
  }, [firstQuestion]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!answer.trim()) return;
    setError("");
    const userMessage = { role: "user", content: answer.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setAnswer("");
    setLoading(true);
    try {
      const res = await api.post("/api/interview/answer", {
        sessionId,
        answer: userMessage.content,
      });
      const { improvements, nextQuestion, strengths, weaknesses, score, session } = res.data;

      const feedbackMessage = {
        role: "assistant",
        content: `Score: ${score}/10\n\nStrengths:\n${strengths}\n\nWeaknesses:\n${weaknesses}\n\nImprovements:\n${improvements}`,
      };
      const nextQuestionMessage = {
        role: "assistant",
        content: nextQuestion,
      };

      setMessages((prev) => [...prev, feedbackMessage, nextQuestionMessage]);
      setCurrentSession({ ...session, lastScore: score });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send answer");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    navigate(`/interview/${sessionId}/result`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <div className="glass-card flex h-[72vh] flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3 sm:px-5">
          <div>
            <h1 className="text-base font-semibold text-white">Live interview</h1>
            <p className="text-sm text-slate-400">
              Answer one question at a time. The AI will adapt as you go.
            </p>
          </div>
          <button
            type="button"
            className="btn-outline rounded-lg px-3 py-2 text-xs font-medium"
            onClick={handleFinish}
          >
            End session
          </button>
        </div>

        <div
          className="chat-scrollbar flex-1 space-y-4 overflow-y-auto bg-slate-950/50 px-4 py-4 sm:px-5"
          ref={scrollRef}
        >
          {messages.map((m, idx) => (
            <ChatMessage key={idx} role={m.role} content={m.content} />
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-slate-800/80 px-4 py-2.5 text-sm text-slate-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary-400" />
                <span>AI is thinking...</span>
              </div>
            </div>
          )}
        </div>

        <ChatInput value={answer} onChange={setAnswer} onSubmit={handleSend} disabled={loading} />
      </div>

      <aside className="space-y-4">
        <div className="glass-card rounded-2xl p-5 text-sm text-slate-300">
          <h2 className="text-base font-semibold text-white">Interview tips</h2>
          <ul className="mt-3 ml-4 list-disc space-y-1.5 text-sm text-slate-400">
            <li>Think aloud and explain your reasoning step by step.</li>
            <li>Use concrete examples, metrics, and trade-offs.</li>
            <li>Highlight how you collaborate, debug, and iterate.</li>
          </ul>
        </div>
        <div className="glass-card rounded-2xl p-5 text-sm text-slate-400">
          <p className="font-semibold text-slate-200">Scoring</p>
          <p className="mt-2">
            Each answer is scored on technical accuracy, depth, clarity, and problem solving. Your
            session score is the average across answers.
          </p>
        </div>
      </aside>
    </div>
  );
}

