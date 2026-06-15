"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricPoint, ServerSummary } from "./types";
import { formatBytes, statusStyle, timeAgo } from "./ui";

const ranges = ["1h", "24h", "7d", "30d"];

export function ServerDetailClient({ serverId }: { serverId: string }) {
  const [range, setRange] = useState("1h");
  const [server, setServer] = useState<ServerSummary | null>(null);
  const [points, setPoints] = useState<MetricPoint[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch(`/api/servers/${serverId}/metrics?range=${range}`, { cache: "no-store" });
    if (!response.ok) {
      setError(response.status === 404 ? "Server not found" : "Could not load metrics");
      return;
    }
    const data = await response.json();
    const now = Date.now();
    const lastSeenMs = data.server.lastSeen ? new Date(data.server.lastSeen).getTime() : 0;
    const ageMs = lastSeenMs ? now - lastSeenMs : Infinity;
    setServer({ ...data.server, status: ageMs < 60_000 ? "online" : ageMs < 300_000 ? "idle" : "offline", latest: null, createdAt: new Date().toISOString(), tags: [] });
    setPoints((data.points || []).map((p: MetricPoint) => ({ ...p, ram: p.ram * 100, disk: p.disk * 100 })));
    setError("");
  }

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15_000);
    return () => window.clearInterval(timer);
  }, [serverId, range]);

  if (error) return <div className="rounded-3xl border border-red-400/30 bg-red-400/10 p-6 text-red-200">{error}</div>;

  return (
    <>
      <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-zinc-900/70 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{server?.name || "Loading server..."}</h1>
            {server ? <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${statusStyle(server.status)}`}><span className="h-2 w-2 rounded-full bg-current" />{server.status}</span> : null}
          </div>
          <p className="mt-3 text-sm text-zinc-400">{server?.os || "Unknown OS"} · kernel {server?.kernel || "unknown"} · {server?.cpuCores || "?"} cores · last seen {timeAgo(server?.lastSeen)}</p>
        </div>
        <div className="flex rounded-2xl border border-zinc-700 bg-zinc-950 p-1">
          {ranges.map((item) => <button key={item} onClick={() => setRange(item)} className={`rounded-xl px-4 py-2 text-sm font-medium ${range === item ? "bg-emerald-400 text-zinc-950" : "text-zinc-400 hover:text-white"}`}>{item}</button>)}
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="CPU %" dataKey="cpu" data={points} color="#34d399" />
        <Chart title="RAM %" dataKey="ram" data={points} color="#60a5fa" />
        <Chart title="Disk %" dataKey="disk" data={points} color="#f59e0b" />
        <NetworkChart data={points} />
        <Chart title="Load average" dataKey="load1" data={points} color="#f472b6" />
      </div>
    </>
  );
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function Chart({ title, dataKey, data, color }: { title: string; dataKey: keyof MetricPoint; data: MetricPoint[]; color: string }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
      <h2 className="mb-4 text-lg font-semibold text-white">{title}</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
            <defs><linearGradient id={`${String(dataKey)}Gradient`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.35} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
            <XAxis dataKey="t" tickFormatter={formatTime} stroke="#71717a" tickLine={false} />
            <YAxis stroke="#71717a" tickLine={false} width={36} />
            <Tooltip contentStyle={{ background: "#09090b", border: "1px solid #3f3f46", borderRadius: 12 }} labelFormatter={(v) => new Date(String(v)).toLocaleString()} />
            <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#${String(dataKey)}Gradient)`} strokeWidth={2} dot={false} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function NetworkChart({ data }: { data: MetricPoint[] }) {
  const shaped = data.map((p) => ({ ...p, rx: p.netRx ? p.netRx / 1024 / 1024 : 0, tx: p.netTx ? p.netTx / 1024 / 1024 : 0 }));
  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
      <h2 className="mb-4 text-lg font-semibold text-white">Network I/O</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={shaped} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
            <XAxis dataKey="t" tickFormatter={formatTime} stroke="#71717a" tickLine={false} />
            <YAxis stroke="#71717a" tickLine={false} width={42} tickFormatter={(v) => `${v}MB`} />
            <Tooltip contentStyle={{ background: "#09090b", border: "1px solid #3f3f46", borderRadius: 12 }} formatter={(v) => formatBytes(Number(v) * 1024 * 1024)} />
            <Line type="monotone" dataKey="rx" stroke="#38bdf8" strokeWidth={2} dot={false} name="RX" />
            <Line type="monotone" dataKey="tx" stroke="#a78bfa" strokeWidth={2} dot={false} name="TX" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
