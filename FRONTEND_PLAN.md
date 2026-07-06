# Frontend Plan — Snip

The frontend has **two audiences**: people who'd actually use a URL shortener, and — more importantly for this project — **recruiters/hiring managers judging the author's engineering + design taste.** Every decision below serves both, and each is annotated with *what it signals*.

The rule: **spend boldness in one place** (the signature), keep everything else quiet and precise. Polish (states, a11y, responsive, dark mode) is the floor, not the feature.

---

## 1. Design thesis
A URL shortener does two things: **it compresses** (long, messy URL → tiny code) and **it measures** (you watch traffic flow through that code). So the product is framed as a **precision instrument for links** — not a generic dashboard.

- **Hero is not a big number.** It's the *transformation moment*: paste a long URL and watch it collapse into a short code along a "hop line," the visual metaphor for a redirect.
- **The link is a conduit.** On the dashboard and analytics, each link is a channel you can watch traffic pulse through.

> Why this isn't the default: the templated answer is a centered headline + "Paste URL → Shorten" + a stats row. We keep the input, but the *hop-line transformation* and the *conduit* framing are specific to what a shortener actually is (redirection + measurement), not decoration bolted onto any SaaS page.

## 2. Tokens

### Color — "Throughput" (cool, technical, not the cream/acid-green/broadsheet defaults)
| Token | Hex | Use |
|---|---|---|
| `--ink` | `#0E1414` | Primary text; dark-mode base (tinted near-black, not pure #000) |
| `--mist` | `#EEF2F1` | Light background (cool green-grey — deliberately *not* cream) |
| `--teal` | `#0FB5A6` | Primary accent = "throughput/signal" (links, primary actions, flow) |
| `--coral` | `#FF6B54` | Data highlight = "heat/clicks" (charts, activity, emphasis) |
| `--slate` | `#5A6B6A` | Muted labels, captions, secondary text |
| `--surface-dark` | `#141B1A` | Dark-mode cards |

Two accent hues on purpose: **teal = flow, coral = clicks** — so charts have a meaningful two-color language instead of arbitrary palette colors.

### Type — deliberate trio, each with a job
- **Display:** `Bricolage Grotesque` — characterful, modern, used with restraint for headings and the short-code reveal.
- **Body:** `Inter` — neutral, legible workhorse.
- **Mono:** `JetBrains Mono` — used **only** for URLs, short codes, and data values. This is *meaningful*: mono marks "machine identifier," it's not styling.

Type scale: 12 / 14 / 16 / 20 / 28 / 40 / 64, tight tracking on display, generous line-height on body.

## 3. Signature element — the **hop line**
A horizontal track that:
- On **create**: animates the long URL compressing into the short code (Framer Motion) — one orchestrated moment.
- On **analytics**: becomes a live conduit — small dots travel the line as clicks come in, paired with a sparkline.

This is the one thing the page is remembered by, and it *is* the product's essence (a redirect hop). Everything else stays disciplined.

## 4. Screens + wireframes

### Landing (public — a recruiter's first impression)
```
┌───────────────────────────────────────────────────────────┐
│  snip                                   [ Log in ] [ Sign up ]│
│                                                             │
│      Shorten a link. Then watch it work.                    │  <- display face
│      Fast redirects, real analytics.                        │
│                                                             │
│   ┌─────────────────────────────────────────┐  [ Shorten ] │
│   │ https://a-very-long-url.com/…            │              │  <- mono input
│   └─────────────────────────────────────────┘              │
│        long url  ──────●──────▶  snip.sh/AxuPArL            │  <- HOP LINE (animated)
│                                                             │
│   Under the hood ────────────────────────────────────────  │
│   ⟶ Redis-cached redirects   ⟶ Click analytics   ⟶ JWT auth │  <- subtle skills signal
│      Bun · Elysia · MongoDB · React · TanStack              │
└───────────────────────────────────────────────────────────┘
```
*Signals:* design taste (distinctive hero), and — via the honest "under the hood" strip — the real stack, turning the landing page into a quiet portfolio pitch.

### Dashboard (authed)
```
┌───────────────────────────────────────────────────────────┐
│  snip                              deepak@…    [ + New link ]│
│  ┌─────────────────────────────────────────┐  [ Shorten ]  │
│  │ paste a URL…                             │               │
│  └─────────────────────────────────────────┘               │
│                                                             │
│  YOUR LINKS                                    sort: recent │
│  ┌────────────┬───────────────────────┬────────┬─────────┐ │
│  │ AxuPArL ⧉  │ anthropic.com/careers │ 1,204 │ ▁▂▅▇▃▁ →│ │  <- code(mono) sparkline
│  │ 9kQ2v1a ⧉  │ github.com/deepakgoud0│    38 │ ▁▁▂▁▁▁ →│ │
│  └────────────┴───────────────────────┴────────┴─────────┘ │
│                                                             │
│  (empty state) No links yet. Shorten your first URL. ↑      │
└───────────────────────────────────────────────────────────┘
```
*Signals:* real data-table UX — copy, QR, per-row sparkline, sort, empty state.

### Link detail / Analytics (the "wow")
```
┌───────────────────────────────────────────────────────────┐
│  ← back      snip.sh/AxuPArL  ⧉        → anthropic.com/…    │
│  long url ══════════●●●══════▶ code     [QR]  1,204 clicks  │  <- live hop line
│                                                             │
│  Clicks over time                                           │
│  ▁▂▃▅▇█▇▅▃▂▁  (area chart, teal→coral gradient)             │
│                                                             │
│  ┌── Top referrers ──┐   ┌── Devices ──┐  ┌── Cache ──┐     │
│  │ google   ▇▇▇▇ 46% │   │ mobile 61%  │  │ hit 92%   │     │
│  │ twitter  ▇▇   22% │   │ desktop 34% │  │ (Redis)   │     │
│  └───────────────────┘   └─────────────┘  └───────────┘     │
└───────────────────────────────────────────────────────────┘
```
*Signals:* charting skill (Recharts/visx), and the **cache-hit ratio** panel quietly proves the Redis layer is real.

## 5. Tech stack → what it signals to a recruiter
| Choice | Why / what it shows |
|---|---|
| **React 19 + Vite + TypeScript (strict)** | Modern, fast, no `any` |
| **TanStack Router** | Type-safe routing — beyond `react-router` basics |
| **TanStack Query** | Server-state caching, optimistic create, invalidation — data-fetching maturity |
| **Elysia Eden Treaty** (typed API client) | *End-to-end type safety* from backend to React — a strong, rare flex |
| **Tailwind v4 + custom tokens** | Utility CSS *without* the templated look |
| **Recharts** (or visx) | The analytics dashboard |
| **Framer Motion** | The signature hop-line motion only — not scattered effects |
| **react-hook-form + Zod** | Real validation; Zod schemas can be shared with the backend |
| **sonner** | Toasts (copy success, errors) |

## 6. Quality floor (non-negotiable — this is what reads as "senior")
- **Dark mode** (first-class, not an afterthought).
- **Responsive** to mobile (hop line stacks, table → cards).
- **Accessibility:** visible keyboard focus, labels, `prefers-reduced-motion` respected (hop line degrades to a simple fade).
- **States for everything:** loading skeletons, empty states (as invitations), inline error messages, a real 404 page.
- **Optimistic UI** on link creation, rolled back on error.

## 7. Copy voice (from the design brief)
Plain, active, sentence case. Name things by what the user does.
- Button: **"Shorten"** (not "Submit"). Success toast: **"Link copied."**
- Empty: **"No links yet. Shorten your first URL."**
- Error: **"That URL doesn't look right — include http:// or https://."** (no apology, tells them the fix).

## 8. Build order
1. Vite + TS + Tailwind + tokens; app shell, routing, dark mode.
2. Auth pages (react-hook-form + Zod) → wire to `/api/auth`.
3. Dashboard: create bar (hop-line animation) + links table + empty state.
4. Analytics detail: charts (needs the analytics API — build that backend slice first).
5. Polish pass: states, a11y, responsive, motion, 404.
6. Deploy on Vercel; point at the deployed API.
