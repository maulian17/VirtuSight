"use client";

import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricPoint, ServerSummary } from "./types";
import { formatBytes, StatusPill, timeAgo } from "./ui";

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

  if (error) return <div className="rounded-2xl border border-danger/20 bg-danger/10 p-6 text-danger">{error}</div>;

  return (
    <>
      <header className="fade-up flex flex-col gap-4 rounded-3xl border border-[var(--color-border)] bg-surface p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{server?.name || "Loading server..."}</h1>
            {server ? <StatusPill status={server.status} /> : null}
          </div>
          <p className="mt-3 text-sm text-secondary">{server?.os || "Unknown OS"} · kernel {server?.kernel || "unknown"} · {server?.cpuCores || "?"} cores · last seen {timeAgo(server?.lastSeen)}</p>
        </div>
        <div className="flex rounded-full border border-[var(--color-border)] bg-primary/5 p-1 shadow-[var(--shadow-level-1)]">
          {ranges.map((item) => <button key={item} onClick={() => setRange(item)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${range === item ? "bg-brand text-primary shadow-[var(--shadow-mint-glow)]" : "text-secondary hover:bg-surface hover:text-primary"}`}>{item}</button>)}
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="CPU %" dataKey="cpu" data={points} color="#18E299" delay={0} />
        <Chart title="RAM %" dataKey="ram" data={points} color="#3772cf" delay={100} />
        <Chart title="Disk %" dataKey="disk" data={points} color="#c37d0d" delay={200} />
        <NetworkChart data={points} delay={300} />
        <Chart title="Load average" dataKey="load1" data={points} color="#ec4899" delay={400} />
      </div>
    </>
  );
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function Chart({ title, dataKey, data, color, delay }: { title: string; dataKey: keyof MetricPoint; data: MetricPoint[]; color: string; delay: number }) {
  return (
    <section className="fade-up rounded-2xl border border-[var(--color-border)] bg-surface p-5 shadow-[var(--shadow-level-2)]" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="mb-4 text-lg font-semibold text-primary">{title}</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
            <defs><linearGradient id={`${String(dataKey)}Gradient`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.35} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="rgba(0,0,0,0.06)" strokeDasharray="3 3" />
            <XAxis dataKey="t" tickFormatter={formatTime} stroke="#666666" tickLine={false} />
            <YAxis stroke="#666666" tickLine={false} width={36} />
            <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 12, color: "#0d0d0d", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} labelFormatter={(v) => new Date(String(v)).toLocaleString()} />
            <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#${String(dataKey)}Gradient)`} strokeWidth={2} dot={false} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function NetworkChart({ data, delay }: { data: MetricPoint[]; delay: number }) {
  const shaped = data.map((p) => ({ ...p, rx: p.netRx ? p.netRx / 1024 / 1024 : 0, tx: p.netTx ? p.netTx / 1024 / 1024 : 0 }));
  return (
    <section className="fade-up rounded-2xl border border-[var(--color-border)] bg-surface p-5 shadow-[var(--shadow-level-2)]" style={{ animationDelay: `${delay}ms` }}>
      <h2 className="mb-4 text-lg font-semibold text-primary">Network I/O</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={shaped} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="rgba(0,0,0,0.06)" strokeDasharray="3 3" />
            <XAxis dataKey="t" tickFormatter={formatTime} stroke="#666666" tickLine={false} />
            <YAxis stroke="#666666" tickLine={false} width={42} tickFormatter={(v) => `${v}MB`} />
            <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 12, color: "#0d0d0d", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} formatter={(v) => formatBytes(Number(v) * 1024 * 1024)} />
            <Line type="monotone" dataKey="rx" stroke="#06b6d4" strokeWidth={2} dot={false} name="RX" />
            <Line type="monotone" dataKey="tx" stroke="#a855f7" strokeWidth={2} dot={false} name="TX" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
