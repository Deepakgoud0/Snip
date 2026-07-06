import { motion, useReducedMotion } from "framer-motion";

interface HopLineProps {
  from?: string;
  to?: string;
  /** Loop the traffic pulse (landing/hero). */
  playing?: boolean;
}

/**
 * The signature element: a long URL on the left, a short code on the right, and
 * a pulse travelling the "hop" between them — the visual metaphor for a redirect.
 */
export function HopLine({ from, to, playing = true }: HopLineProps) {
  const reduce = useReducedMotion();

  return (
    <div className="flex items-center gap-3 w-full font-mono text-xs sm:text-sm">
      <span
        className="truncate max-w-[42%] text-slate"
        title={from || "your-long-url.com/…"}
      >
        {from || "your-long-url.com/…"}
      </span>

      <div className="relative flex-1 h-px bg-line dark:bg-line-dark">
        {!reduce && playing && (
          <motion.span
            className="absolute top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-teal"
            style={{ boxShadow: "0 0 12px var(--color-teal)" }}
            initial={{ left: "0%" }}
            animate={{ left: "100%" }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.35,
            }}
          />
        )}
        <span className="absolute -right-1 top-1/2 -translate-y-1/2 text-teal">
          ▸
        </span>
      </div>

      <span className="whitespace-nowrap font-semibold text-teal">
        {to || "snip.sh/…"}
      </span>
    </div>
  );
}
