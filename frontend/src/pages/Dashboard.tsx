import { useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, ExternalLink, BarChart3, Link2 as LinkIcon } from "lucide-react";
import { Header } from "../components/Header";
import { api, API_URL, ApiError, type Link as LinkType } from "../lib/api";

export function Dashboard() {
  const qc = useQueryClient();
  const [url, setUrl] = useState("");

  const { data: links, isLoading } = useQuery({
    queryKey: ["links"],
    queryFn: api.listLinks,
  });

  const createMut = useMutation({
    mutationFn: (u: string) => api.createLink(u),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["links"] });
      setUrl("");
      toast.success("Link created.");
    },
    onError: (e) =>
      toast.error(e instanceof ApiError ? e.message : "Could not create link."),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (trimmed) createMut.mutate(trimmed);
  };

  const shortUrl = (code: string) => `${API_URL}/${code}`;
  const copy = (code: string) => {
    navigator.clipboard.writeText(shortUrl(code));
    toast.success("Link copied.");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        <h1 className="text-2xl font-extrabold mb-6">Your links</h1>

        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            inputMode="url"
            aria-label="URL to shorten"
            placeholder="Paste a URL to shorten…"
            className="flex-1 rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-3 font-mono text-sm outline-none focus:border-teal transition-colors"
          />
          <button
            type="submit"
            disabled={createMut.isPending}
            className="rounded-xl bg-teal text-white px-6 py-3 font-medium hover:bg-teal-600 disabled:opacity-60 transition-colors"
          >
            {createMut.isPending ? "Shortening…" : "Shorten"}
          </button>
        </form>

        {isLoading ? (
          <ListSkeleton />
        ) : !links || links.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-2">
            {links.map((link) => (
              <LinkRow
                key={link._id}
                link={link}
                shortUrl={shortUrl(link.code)}
                onCopy={() => copy(link.code)}
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function LinkRow({
  link,
  shortUrl,
  onCopy,
}: {
  link: LinkType;
  shortUrl: string;
  onCopy: () => void;
}) {
  return (
    <li className="flex items-center gap-4 rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark px-4 py-3">
      <div className="min-w-0 flex-1">
        <span className="font-mono font-semibold text-teal">/{link.code}</span>
        <p className="truncate text-sm text-slate" title={link.url}>
          {link.url}
        </p>
      </div>

      <div className="text-right shrink-0">
        <div className="font-mono text-sm">{link.clicks.toLocaleString()}</div>
        <div className="text-xs text-slate">clicks</div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <IconButton label="Copy short link" onClick={onCopy}>
          <Copy size={16} />
        </IconButton>
        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Open short link"
          className="grid place-items-center h-9 w-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <ExternalLink size={16} />
        </a>
        <Link
          to="/links/$code"
          params={{ code: link.code }}
          aria-label="View analytics"
          className="grid place-items-center h-9 w-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 hover:text-teal transition-colors"
        >
          <BarChart3 size={16} />
        </Link>
      </div>
    </li>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid place-items-center h-9 w-9 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
    >
      {children}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-line dark:border-line-dark py-16 text-center">
      <div className="grid place-items-center h-12 w-12 rounded-full bg-teal/10 text-teal mb-4">
        <LinkIcon size={20} />
      </div>
      <p className="font-medium mb-1">No links yet</p>
      <p className="text-sm text-slate">
        Shorten your first URL using the box above.
      </p>
    </div>
  );
}

function ListSkeleton() {
  return (
    <ul className="space-y-2">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="h-[68px] rounded-xl border border-line dark:border-line-dark bg-surface dark:bg-surface-dark animate-pulse"
        />
      ))}
    </ul>
  );
}
