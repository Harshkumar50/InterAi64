import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-sm font-bold text-white shadow-lg shadow-primary-600/25">
            AI
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-white">Interview Prep</span>
            <span className="text-[10px] text-slate-400">Mock interviews with AI</span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-4 text-sm">
          {user && (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `hidden rounded-lg px-3 py-2 text-slate-300 transition-colors hover:bg-slate-800/50 hover:text-white sm:inline-block ${
                    isActive ? "text-primary-400" : ""
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) =>
                  `hidden rounded-lg px-3 py-2 text-slate-300 transition-colors hover:bg-slate-800/50 hover:text-white sm:inline-block ${
                    isActive ? "text-primary-400" : ""
                  }`
                }
              >
                History
              </NavLink>
            </>
          )}

          {!user ? (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `btn-outline rounded-lg px-4 py-2 text-xs font-medium sm:text-sm ${
                    isActive ? "border-primary-500 text-primary-300" : ""
                  }`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="btn-primary rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
              >
                Get started
              </NavLink>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-slate-400 sm:inline">
                Hi, <span className="font-medium text-slate-100">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline rounded-lg px-4 py-2 text-xs font-medium sm:text-sm"
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

