import { Link } from "@tanstack/react-router";
import { useAuth } from "../lib/auth";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto w-full">
      <Link to="/" aria-label="Snip home">
        <Wordmark />
      </Link>

      <nav className="flex items-center gap-3">
        <ThemeToggle />
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="text-sm hover:text-teal transition-colors">
              Dashboard
            </Link>
            <button
              onClick={logout}
              className="text-sm text-slate hover:text-coral transition-colors"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm hover:text-teal transition-colors">
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-ink text-mist dark:bg-mist dark:text-ink px-3.5 py-1.5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Sign up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
