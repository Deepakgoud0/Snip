import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" aria-label="Snip home">
          <Wordmark />
        </Link>
        <ThemeToggle />
      </div>

      <main className="flex-1 grid place-items-center px-6 py-10">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-extrabold mb-1">{title}</h1>
          <p className="text-slate text-sm mb-8">{subtitle}</p>
          {children}
          <p className="text-sm text-slate mt-6">{footer}</p>
        </div>
      </main>
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border bg-surface dark:bg-surface-dark px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-teal";
