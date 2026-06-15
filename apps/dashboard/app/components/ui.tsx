import type { ReactNode } from "react";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-lg font-black text-primary shadow-[var(--shadow-mint-glow)] ring-1 ring-brand/30">
        V
      </div>
      <div>
        <p className="text-xl font-semibold tracking-tight text-primary">VirtuSight</p>
        <p className="text-xs uppercase tracking-[0.28em] text-muted">VPS Monitor</p>
      </div>
    </div>
  );
}

export function percentColor(value: number) {
  if (value > 85) return "bg-danger/10 text-danger";
  if (value >= 70) return "bg-warning/15 text-warning";
  return "bg-brand/15 text-brand";
}

export function barColor(value: number) {
  if (value > 85) return "bg-danger";
  if (value >= 70) return "bg-warning";
  return "bg-brand";
}

export function statusStyle(status: string) {
  if (status === "online") return "border-brand/30 bg-brand/15 text-brand shadow-[0_2px_10px_rgba(24,226,153,0.12)]";
  if (status === "idle") return "border-warning/30 bg-warning/15 text-warning shadow-[0_2px_10px_rgba(195,125,13,0.10)]";
  return "border-danger/20 bg-danger/10 text-danger";
}

export function StatusPill({ status }: { status: string }) {
  const dot = status === "online" ? "bg-brand" : status === "idle" ? "bg-warning" : "bg-danger";
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle(status)}`}>
      <span className="relative flex h-2 w-2">
        {status === "online" ? <span className={`absolute inline-flex h-full w-full rounded-full ${dot} status-ping`} /> : null}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
      </span>
      {status}
    </span>
  );
}

export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return "never";
  const ms = new Date(value).getTime();
  if (!Number.isFinite(ms)) return "never";
  const seconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function formatBytes(bytes: number | null | undefined) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
}

export function Progress({ label, value, detail }: { label: string; value: number; detail?: string }) {
  const safeValue = Math.min(100, Math.max(0, value));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-primary">{label}</span>
        <span className="font-mono text-sm tabular-nums text-primary">{value.toFixed(1)}%{detail ? <span className="text-muted"> · {detail}</span> : null}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-primary/10 ring-1 ring-primary/5">
        <div className={`h-full rounded-full ${barColor(value)} transition-[width] duration-500 ease-out`} style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[var(--color-border)] bg-surface shadow-[var(--shadow-card)] transition duration-200 ease-out hover:-translate-y-1 hover:border-brand/30 hover:shadow-[var(--shadow-card-hover)] ${className}`}>{children}</div>;
}

export function StatCard({ label, value, hint, accent = "brand" }: { label: string; value: string | number; hint?: string; accent?: "brand" | "warning" | "danger" | "info" }) {
  const accentClass = accent === "warning" ? "text-warning" : accent === "danger" ? "text-danger" : accent === "info" ? "text-info" : "text-brand";
  const dotClass = accent === "warning" ? "bg-warning" : accent === "danger" ? "bg-danger" : accent === "info" ? "bg-info" : "bg-brand";
  return (
    <Card className="p-5 fade-up">
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted">{label}</p>
        <span className={`h-2.5 w-2.5 rounded-full ${dotClass} shadow-[0_0_0_6px_rgba(24,226,153,0.08)]`} />
      </div>
      <p className={`mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums ${accentClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </Card>
  );
}
