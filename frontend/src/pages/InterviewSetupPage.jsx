import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import { useInterview } from "../hooks/useInterview.js";

const DOMAINS = ["frontend", "backend", "dsa", "devops", "general"];
const DIFFICULTIES = ["easy", "medium", "hard"];

export default function InterviewSetupPage() {
  const navigate = useNavigate();
  const { setCurrentSession } = useInterview();
  const [domain, setDomain] = useState("frontend");
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/interview/start", { domain, difficulty });
      const { sessionId, firstQuestion, session } = res.data;
      setCurrentSession({ ...session, firstQuestion });
      navigate(`/interview/${sessionId}`, { state: { firstQuestion, sessionId } });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr,1fr]">
      <form onSubmit={handleStart} className="glass-card space-y-6 rounded-2xl p-6 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Set up your interview
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Choose your domain and difficulty. The AI will adapt questions to your level.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Interview domain
            </label>
            <select
              className="input-field"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Difficulty level
            </label>
            <select
              className="input-field"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/50 bg-red-950/50 px-3 py-2.5 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn-primary w-full rounded-xl py-3 text-sm font-semibold"
          disabled={loading}
        >
          {loading ? "Creating session..." : "Start interview"}
        </button>
      </form>

      <div className="glass-card space-y-4 rounded-2xl p-6 text-sm text-slate-300">
        <h2 className="text-base font-semibold text-white">How it works</h2>
        <ol className="ml-4 list-decimal space-y-2 text-sm text-slate-400">
          <li>Select your interview domain and difficulty.</li>
          <li>The AI generates your first question.</li>
          <li>Answer in your own words — like a real interview.</li>
          <li>Get a score, strengths, weaknesses, and a follow-up question.</li>
          <li>See your session summary and track progress on the dashboard.</li>
        </ol>
      </div>
    </div>
  );
}

