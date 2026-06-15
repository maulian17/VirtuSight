"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ServerSummary } from "./types";
import { formatBytes, Logo, Progress, StatCard, StatusPill, timeAgo } from "./ui";

export function DashboardClient() {
  const router = useRouter();
  const [servers, setServers] = useState<ServerSummary[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/servers", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      setServers(data.servers || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
  }

  const stats = useMemo(() => {
    const total = servers.length;
    const online = servers.filter((s) => s.status === "online").length;
    const offline = servers.filter((s) => s.status === "offline").length;
    const withMetrics = servers.filter((s) => s.latest);
    const avgCpu = withMetrics.length ? withMetrics.reduce((sum, s) => sum + (s.latest?.cpu ?? 0), 0) / withMetrics.length : 0;
    const avgRam = withMetrics.length ? withMetrics.reduce((sum, s) => sum + (s.latest?.ram ?? 0), 0) / withMetrics.length : 0;
    return { total, online, offline, avgCpu, avgRam };
  }, [servers]);

  return (
    <main className="hero-radial min-h-screen bg-background px-4 pb-10 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="sticky top-0 z-10 -mx-4 flex flex-col gap-4 border-b border-[var(--color-border)] bg-surface/85 px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between lg:-mx-8 lg:px-8">
          <Logo />
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/settings" className="rounded-full px-4 py-2 text-sm font-medium text-secondary transition hover:bg-primary/5 hover:text-primary">Settings</Link>
            <Link href="/servers/new" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-primary shadow-[var(--shadow-mint-glow)] transition hover:-translate-y-0.5 hover:bg-brand/90">Add Server</Link>
            <button onClick={logout} className="rounded-full px-4 py-2 text-sm font-medium text-secondary transition hover:bg-primary/5 hover:text-primary">Logout</button>
          </div>
        </header>
        <section className="py-10">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-primary sm:text-4xl">Real-time monitoring of {stats.total} server{stats.total === 1 ? "" : "s"}</h1>
          <p className="mt-2 text-sm text-muted">Live metrics from your connected VPS fleet. Refreshes every 15 seconds.</p>
        </section>
        {!loading && stats.total > 0 ? (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total servers" value={stats.total} hint={`${stats.online} online`} />
            <StatCard label="Online" value={stats.online} hint={stats.offline > 0 ? `${stats.offline} offline` : "all systems go"} accent="brand" />
            <StatCard label="Avg CPU" value={`${stats.avgCpu.toFixed(1)}%`} hint="across fleet" accent={stats.avgCpu > 70 ? "warning" : "brand"} />
            <StatCard label="Avg RAM" value={`${stats.avgRam.toFixed(1)}%`} hint="across fleet" accent={stats.avgRam > 70 ? "warning" : "brand"} />
          </section>
        ) : null}
        <section className="py-8">
          {loading ? <p className="rounded-2xl border border-[var(--color-border)] bg-surface p-6 text-secondary shadow-[var(--shadow-card)]">Loading servers...</p> : servers.length === 0 ? <EmptyState /> : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{servers.map((server) => <ServerCard key={server.id} server={server} />)}</div>}
        </section>
      </div>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="fade-up rounded-3xl border-2 border-dashed border-brand/30 bg-brand/5 p-12 text-center shadow-[var(--shadow-card)]">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand/15 text-3xl font-black text-brand shadow-[var(--shadow-mint-glow)]">+</div>
      <h2 className="mt-5 text-2xl font-semibold text-primary">No servers yet</h2>
      <p className="mt-2 text-secondary">Register your first VPS and the agent token will appear here.</p>
      <Link href="/servers/new" className="mt-6 inline-flex rounded-full bg-brand px-6 py-3 font-semibold text-primary shadow-[var(--shadow-mint-glow)] transition hover:-translate-y-0.5 hover:bg-brand/90">Add your first server</Link>
    </div>
  );
}

function ServerCard({ server }: { server: ServerSummary }) {
  const ramTotal = server.totalMemory ? formatBytes(server.totalMemory) : undefined;
  const diskTotal = server.totalDisk ? formatBytes(server.totalDisk) : undefined;
  const osInitial = (server.os || "?").charAt(0).toUpperCase();
  return (
    <Link href={`/servers/${server.id}`} className="group fade-up flex flex-col rounded-2xl border border-[var(--color-border)] bg-surface p-5 shadow-[var(--shadow-card)] transition duration-200 ease-out hover:-translate-y-1 hover:border-brand/40 hover:shadow-[var(--shadow-card-hover)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/5 text-base font-bold text-primary ring-1 ring-primary/5">{osInitial}</div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-primary transition group-hover:text-brand">{server.name}</h2>
            <p className="mt-0.5 text-xs text-muted">Last seen {timeAgo(server.lastSeen)}</p>
          </div>
        </div>
        <StatusPill status={server.status} />
      </div>
      <div className="mt-5 space-y-3.5">
        <Progress label="CPU" value={server.latest?.cpu ?? 0} />
        <Progress label="RAM" value={server.latest?.ram ?? 0} detail={ramTotal} />
        <Progress label="Disk" value={server.latest?.disk ?? 0} detail={diskTotal} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[var(--color-border)] pt-4 text-xs text-muted">
        <span className="font-medium text-primary">{server.os || "Unknown OS"}</span>
        <span>·</span>
        <span>{server.cpuCores || "?"} cores</span>
        {server.hostname ? <><span>·</span><span className="font-mono">{server.hostname}</span></> : null}
      </div>
    </Link>
  );
}
