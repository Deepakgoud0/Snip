import type { ReactNode } from "react";
import { useParams, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MousePointerClick, Zap } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Header } from "../components/Header";
import { HopLine } from "../components/HopLine";
import { api, API_URL, type Analytics as AnalyticsData } from "../lib/api";

const TEAL = "#0fb5a6";
const CORAL = "#ff6b54";
const SLATE = "#5a6b6a";
const DEVICE_COLORS = [TEAL, CORAL, SLATE, "#9bb0ad"];

const tooltipStyle = {
  background: "var(--color-surface-dark)",
  border: "1px solid var(--color-line-dark)",
  borderRadius: 8,
  color: "#fff",
  fontSize: 12,
  fontFamily: "var(--font-mono)",
};

export function Analytics() {
  const { code } = useParams({ from: "/links/$code" });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["analytics", code],
    queryFn: () => api.getAnalytics(code),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate hover:text-teal transition-colors mb-6"
        >
          <ArrowLeft size={16} /> Back to links
        </Link>

        {isLoading ? (
          <p className="text-slate">Loading analytics…</p>
        ) : isError || !data ? (
          <p className="text-coral">Couldn't load analytics for this link.</p>
        ) : (
          <AnalyticsView data={data} code={code} />
        )}
      </main>
    </div>
  );
}

function AnalyticsView({ data, code }: { data: AnalyticsData; code: string }) {
  return (
    <>
      {/* Header card with the live hop line */}
      <div className="rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-5 mb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <a
            href={`${API_URL}/${code}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono font-semibold text-teal text-lg"
          >
            /{code}
          </a>
          <div className="flex items-center gap-2 text-sm">
            <MousePointerClick size={16} className="text-coral" />
            <span className="font-mono font-semibold">
              {data.clicks.toLocaleString()}
            </span>
            <span className="text-slate">total clicks</span>
          </div>
        </div>
        <HopLine from={data.url} to={`snip.sh/${code}`} playing={data.clicks > 0} />
      </div>

      {data.clicks === 0 ? (
        <div className="rounded-xl border border-dashed border-line dark:border-line-dark py-16 text-center">
          <p className="font-medium mb-1">No clicks yet</p>
          <p className="text-sm text-slate">
            Share your short link — analytics appear here as people visit it.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card title="Clicks over time" className="sm:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.overTime} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={TEAL} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={TEAL} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={SLATE} opacity={0.15} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d: string) => d.slice(5)}
                  tick={{ fontSize: 11, fill: SLATE }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: SLATE }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: TEAL }} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke={TEAL}
                  strokeWidth={2}
                  fill="url(#fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Top referrers">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={data.referrers}
                layout="vertical"
                margin={{ left: 8, right: 8 }}
              >
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="referrer"
                  tick={{ fontSize: 11, fill: SLATE }}
                  tickLine={false}
                  axisLine={false}
                  width={90}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: SLATE, opacity: 0.1 }} />
                <Bar dataKey="count" fill={CORAL} radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Devices">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data.devices}
                  dataKey="count"
                  nameKey="device"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {data.devices.map((_, i) => (
                    <Cell key={i} fill={DEVICE_COLORS[i % DEVICE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-3 text-xs -mt-2">
              {data.devices.map((d, i) => (
                <span key={d.device} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: DEVICE_COLORS[i % DEVICE_COLORS.length] }}
                  />
                  {d.device} ({d.count})
                </span>
              ))}
            </div>
          </Card>

          <Card title="Redis cache" className="sm:col-span-2">
            <div className="flex items-center gap-6">
              <div className="grid place-items-center h-16 w-16 rounded-full bg-teal/10 text-teal shrink-0">
                <Zap size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold text-teal">
                    {Math.round(data.cache.ratio * 100)}%
                  </span>
                  <span className="text-sm text-slate">cache-hit rate</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-line dark:bg-line-dark overflow-hidden">
                  <div
                    className="h-full bg-teal"
                    style={{ width: `${Math.round(data.cache.ratio * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate mt-2 font-mono">
                  {data.cache.hits} served from Redis · {data.cache.misses} from MongoDB
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

function Card({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark p-5 ${className}`}
    >
      <h2 className="font-mono text-xs uppercase tracking-[0.15em] text-slate mb-4">
        {title}
      </h2>
      {children}
    </section>
  );
}
