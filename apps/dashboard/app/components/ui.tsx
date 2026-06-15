export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-lg font-black text-primary shadow-[0_4px_12px_rgba(24,226,153,0.25)]">
        V
      </div>
      <div>
        <p className="text-xl font-semibold tracking-tight text-primary">VirtuSight</p>
        <p className="text-xs uppercase tracking-[0.3em] text-muted">VPS Monitor</p>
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
  if (status === "online") return "bg-brand/15 text-brand border-brand/30 font-semibold";
  if (status === "idle") return "bg-warning/15 text-warning border-warning/30 font-semibold";
  return "bg-muted/10 text-muted border-[var(--color-border)]";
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
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-primary">{label}</span>
        <span className="font-mono text-sm text-primary">{value.toFixed(1)}%{detail ? <span className="text-muted"> · {detail}</span> : null}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-primary/10">
        <div className={`h-full rounded-full ${barColor(value)} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint, accent }: { label: string; value: string | number; hint?: string; accent?: "brand" | "warning" | "danger" | "info" }) {
  const accentClass = accent === "warning" ? "text-warning" : accent === "danger" ? "text-danger" : accent === "info" ? "text-info" : "text-brand";
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-surface p-5 shadow-[var(--shadow-level-1)]">
      <p className="text-xs font-medium uppercase tracking-[0.15em] text-muted">{label}</p>
      <p className={`mt-2 text-3xl font-semibold tracking-tight ${accentClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
