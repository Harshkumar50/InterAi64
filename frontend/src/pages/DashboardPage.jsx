import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import StatsCard from "../components/StatsCard.jsx";

export default function DashboardPage() {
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

  const stats = useMemo(() => {
    if (!sessions.length) {
      return {
        total: 0,
        avgScore: 0,
        domainMap: {},
      };
    }
    const total = sessions.length;
    const avgScore =
      sessions.reduce((sum, s) => sum + (Number(s.score) || 0), 0) / (sessions.length || 1);

    const domainMap = {};
    for (const s of sessions) {
      const key = s.domain || "unknown";
      if (!domainMap[key]) {
        domainMap[key] = { count: 0, sum: 0 };
      }
      domainMap[key].count += 1;
      domainMap[key].sum += Number(s.score) || 0;
    }
    return { total, avgScore, domainMap };
  }, [sessions]);

  const performanceLevel =
    stats.avgScore < 4 ? "Needs Improvement" : stats.avgScore < 7 ? "Moderate" : "Strong Candidate";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Your dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Track your mock interviews, scores, and growth across domains.
          </p>
        </div>
        <Link
          to="/interview/setup"
          className="btn-primary shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          Start new interview
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        <StatsCard
          label="Total interviews"
          value={stats.total}
          subLabel="Completed mock sessions"
        />
        <StatsCard
          label="Average score"
          value={`${stats.avgScore.toFixed(1)}/10`}
          subLabel={stats.total ? `Overall: ${performanceLevel}` : "Complete a session to see score"}
        />
        <StatsCard
          label="Best domain"
          value={
            Object.keys(stats.domainMap).length
              ? Object.entries(stats.domainMap)
                  .map(([domain, d]) => [domain, d.sum / (d.count || 1)])
                  .sort((a, b) => b[1] - a[1])[0][0]
              : "—"
          }
          subLabel="Based on average score"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr,1fr]">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Recent activity</h2>
            <Link
              to="/history"
              className="text-sm font-medium text-primary-400 hover:text-primary-300"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-2 text-sm text-slate-300">
            {!sessions.length && (
              <p className="rounded-xl bg-slate-800/40 p-4 text-slate-400">
                No interviews yet. Start your first mock session.
              </p>
            )}
            {sessions.slice(0, 5).map((s) => (
              <Link
                key={s._id}
                to={`/interview/${s._id}/result`}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-800/40 px-4 py-3 transition-colors hover:border-primary-500/50 hover:bg-slate-800/60"
              >
                <div>
                  <p className="font-medium capitalize text-slate-100">
                    {s.domain} · {s.difficulty}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(s.createdAt).toLocaleString()} · Score:{" "}
                    <span className="text-primary-300">{(s.score ?? 0).toFixed(1)}/10</span>
                  </p>
                </div>
                <span className="text-[11px] text-slate-500">View</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h2 className="text-base font-semibold text-white">Domain performance</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-300">
            {!Object.keys(stats.domainMap).length && (
              <p className="rounded-xl bg-slate-800/40 p-4 text-slate-400">
                Once you complete interviews in different domains, you&apos;ll see them here.
              </p>
            )}
            {Object.entries(stats.domainMap).map(([domain, d]) => (
              <div
                key={domain}
                className="flex items-center justify-between rounded-xl bg-slate-800/60 px-4 py-2.5"
              >
                <span className="capitalize text-slate-100">{domain}</span>
                <span className="text-slate-300">
                  {(d.sum / (d.count || 1)).toFixed(1)}/10{" "}
                  <span className="text-slate-500">
                    ({d.count} session{d.count === 1 ? "" : "s"})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

