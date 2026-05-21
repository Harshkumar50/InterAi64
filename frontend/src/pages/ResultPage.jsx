import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api.js";
import StatsCard from "../components/StatsCard.jsx";

export default function ResultPage() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/api/interview/${sessionId}`);
        setSession(res.data.session);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          <span className="text-sm text-slate-400">Loading results...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-300">
        Session not found.{" "}
        <Link to="/dashboard" className="font-medium text-primary-400 hover:text-primary-300">
          Go back to dashboard
        </Link>
      </div>
    );
  }

  const level =
    session.score < 4 ? "Needs Improvement" : session.score < 7 ? "Moderate" : "Strong Candidate";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Interview summary
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {new Date(session.createdAt).toLocaleString()} ·{" "}
            <span className="capitalize">
              {session.domain} · {session.difficulty}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/interview/setup"
            className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            Retry interview
          </Link>
          <Link
            to="/dashboard"
            className="btn-outline rounded-xl px-5 py-2.5 text-sm font-medium"
          >
            Back to dashboard
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <StatsCard
          label="Overall score"
          value={`${(session.score ?? 0).toFixed(1)}/10`}
          subLabel={level}
        />
        <StatsCard
          label="Questions answered"
          value={session.answers?.length || 0}
          subLabel="Each answer contributes to your average"
        />
        <StatsCard
          label="Domain"
          value={session.domain.toUpperCase()}
          subLabel={`Difficulty: ${session.difficulty}`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card rounded-2xl p-5 text-sm text-slate-200">
          <h2 className="text-base font-semibold text-white">Strengths</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {session.strengths || "No strengths recorded yet."}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5 text-sm text-slate-200">
          <h2 className="text-base font-semibold text-white">Areas to improve</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {session.weaknesses || "No weaknesses recorded yet."}
          </p>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 text-sm text-slate-200">
        <h2 className="text-base font-semibold text-white">Actionable feedback</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {session.feedback ||
            "As you complete more interviews, you’ll see targeted suggestions here."}
        </p>
      </div>
    </div>
  );
}

