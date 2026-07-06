import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Header } from "../components/Header";
import { HopLine } from "../components/HopLine";
import { useAuth } from "../lib/auth";

const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function randomCode(len = 7): string {
  let s = "";
  for (let i = 0; i < len; i++) {
    s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return s;
}

export function Landing() {
  const [url, setUrl] = useState("");
  const [preview] = useState(randomCode);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: isAuthenticated ? "/dashboard" : "/register" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col justify-center max-w-3xl mx-auto w-full px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal mb-4">
            URL shortener · analytics
          </p>
          <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05] mb-4">
            Shorten a link.
            <br />
            Then watch it work.
          </h1>
          <p className="text-slate text-lg mb-10 max-w-xl">
            Fast, Redis-cached redirects and real click analytics — so every link
            you share becomes something you can measure.
          </p>

          <form
            onSubmit={onSubmit}
            className="flex flex-col sm:flex-row gap-3 mb-6"
          >
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              inputMode="url"
              aria-label="URL to shorten"
              placeholder="https://a-very-long-url.com/…"
              className="flex-1 rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-3 font-mono text-sm outline-none focus:border-teal transition-colors"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal text-white px-6 py-3 font-medium hover:bg-teal-600 transition-colors"
            >
              Shorten
            </button>
          </form>

          <div className="rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-4 mb-14">
            <HopLine from={url} to={`snip.sh/${preview}`} />
          </div>

          <div className="border-t border-line dark:border-line-dark pt-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate mb-3">
              Under the hood
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm mb-3">
              <span>⟶ Redis-cached redirects</span>
              <span>⟶ Click analytics</span>
              <span>⟶ Self-implemented JWT auth</span>
            </div>
            <p className="font-mono text-xs text-slate">
              Bun · Elysia · MongoDB · React · TanStack · Tailwind
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
