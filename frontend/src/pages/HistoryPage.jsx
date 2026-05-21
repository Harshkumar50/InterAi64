import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

export default function HistoryPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/api/interview/history");
        setSessions(res.data.sessions || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          <span className="text-sm text-slate-400">Loading history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Interview history
        </h1>
        <Link
          to="/interview/setup"
          className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          New interview
        </Link>
      </div>

      <div className="glass-card overflow-hidden rounded-2xl divide-y divide-slate-800/80 text-sm text-slate-200">
        {!sessions.length && (
          <div className="p-8 text-center text-slate-400">
            No interviews yet. Start your first mock session from the dashboard.
          </div>
        )}
        {sessions.map((s) => (
          <Link
            key={s._id}
            to={`/interview/${s._id}/result`}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-800/50"
          >
            <div>
              <p className="text-sm font-medium capitalize text-slate-100">
                {s.domain} · {s.difficulty}
              </p>
              <p className="text-xs text-slate-400">
                {new Date(s.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="text-right text-xs text-slate-300">
              <p>
                Score:{" "}
                <span className="font-semibold text-primary-300">
                  {(s.score ?? 0).toFixed(1)}/10
                </span>
              </p>
              <p className="text-[11px] text-slate-500">View details</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

