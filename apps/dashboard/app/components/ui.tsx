export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 text-lg font-black text-emerald-300 shadow-lg shadow-emerald-950/40">
        V
      </div>
      <div>
        <p className="text-xl font-semibold tracking-tight text-white">VirtuSight</p>
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">VPS Monitor</p>
      </div>
    </div>
  );
}

export function percentColor(value: number) {
  if (value > 85) return "bg-red-400 text-red-200";
  if (value >= 70) return "bg-amber-400 text-amber-200";
  return "bg-emerald-400 text-emerald-200";
}

export function barColor(value: number) {
  if (value > 85) return "bg-red-400";
  if (value >= 70) return "bg-amber-400";
  return "bg-emerald-400";
}

export function statusStyle(status: string) {
  if (status === "online") return "bg-emerald-400 text-emerald-300 border-emerald-400/30";
  if (status === "idle") return "bg-amber-400 text-amber-300 border-amber-400/30";
  return "bg-zinc-500 text-zinc-400 border-zinc-600";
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
        <span className="text-zinc-400">{label}</span>
        <span className="font-medium text-zinc-100">{value.toFixed(1)}%{detail ? ` · ${detail}` : ""}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
        <div className={`h-full rounded-full ${barColor(value)}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}
