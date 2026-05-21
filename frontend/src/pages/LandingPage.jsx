import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <section className="grid gap-12 py-4 md:grid-cols-[1.3fr,1fr] md:gap-10 lg:py-8">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
          Ace your next interview with{" "}
          <span className="bg-gradient-to-r from-primary-400 to-indigo-400 bg-clip-text text-transparent">
            AI-powered mock interviews
          </span>
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Practice real-world Frontend, Backend, DSA, and DevOps interviews. Get instant feedback,
          scores, and insights from an AI interviewer trained to evaluate like a senior engineer.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to={user ? "/interview/setup" : "/register"}
            className="btn-primary px-6 py-3 text-sm font-semibold"
          >
            {user ? "Start a mock interview" : "Start for free"}
          </Link>
          {user ? (
            <Link to="/dashboard" className="btn-outline px-6 py-3 text-sm font-medium">
              View dashboard
            </Link>
          ) : (
            <Link to="/login" className="btn-outline px-6 py-3 text-sm font-medium">
              Sign in
            </Link>
          )}
        </div>
        <div className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2 sm:text-sm">
          <div className="glass-card rounded-2xl p-5">
            <p className="font-semibold text-white">Adaptive difficulty</p>
            <p className="mt-1.5 text-slate-400">
              Questions that match your level and ramp up as you improve.
            </p>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <p className="font-semibold text-white">Structured feedback</p>
            <p className="mt-1.5 text-slate-400">
              Clear strengths, weaknesses, and action items after every answer.
            </p>
          </div>
        </div>
      </div>

      <div className="glass-card relative overflow-hidden rounded-2xl border-primary-500/20">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-600/30 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-primary-300">
              Live mock interview
            </p>
            <div className="space-y-3 text-xs text-slate-200">
              <div className="rounded-xl bg-slate-900/70 p-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">AI Interviewer</p>
                <p className="mt-1">
                  Walk me through how you would design a scalable authentication system for a MERN
                  stack application.
                </p>
              </div>
              <div className="flex justify-end">
                <div className="max-w-[75%] rounded-xl bg-primary-600 px-3 py-2 text-xs">
                  I&apos;d start by using JWT-based auth, storing hashed passwords with bcrypt, and
                  splitting auth into dedicated services...
                </div>
              </div>
              <div className="rounded-xl bg-slate-900/70 p-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Feedback snapshot
                </p>
                <p className="mt-1 text-slate-200">
                  <span className="font-semibold text-primary-300">Score: 8.5/10 ·</span> Strong
                  architectural thinking. Could go deeper on failure modes and token rotation.
                </p>
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-slate-400">
            Built with React, Node, MongoDB, and OpenAI — optimized for real interview preparation.
          </p>
        </div>
      </div>
    </section>
  );
}

