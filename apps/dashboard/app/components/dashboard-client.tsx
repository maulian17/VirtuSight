"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ServerSummary } from "./types";
import { formatBytes, Logo, Progress, statusStyle, timeAgo } from "./ui";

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

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="sticky top-0 z-10 -mx-4 flex flex-col gap-4 border-b border-[var(--color-border)] bg-background/95 px-4 pb-6 pt-2 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-0">
          <Logo />
          <div className="flex flex-wrap gap-3">
            <Link href="/settings" className="px-2 py-2 text-sm font-medium text-secondary hover:text-primary">Settings</Link>
            <Link href="/servers/new" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-primary hover:bg-brand/80">Add Server</Link>
            <button onClick={logout} className="px-2 py-2 text-sm font-medium text-secondary hover:text-primary">Logout</button>
          </div>
        </header>
        <section className="py-8">
          <p className="text-sm uppercase tracking-[0.3em] text-brand">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-primary sm:text-4xl">Real-time monitoring of {servers.length} servers</h1>
        </section>
        {loading ? <p className="text-secondary">Loading servers...</p> : servers.length === 0 ? <EmptyState /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{servers.map((server) => <ServerCard key={server.id} server={server} />)}</div>}
      </div>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed border-brand/30 bg-brand/5 p-10 text-center">
      <h2 className="text-2xl font-semibold text-primary">No servers yet</h2>
      <p className="mt-2 text-secondary">Register first VPS and agent token appears here.</p>
      <Link href="/servers/new" className="mt-6 inline-flex rounded-full bg-brand px-5 py-3 font-semibold text-primary hover:bg-brand/80">Add Server</Link>
    </div>
  );
}

function ServerCard({ server }: { server: ServerSummary }) {
  const ramTotal = server.totalMemory ? formatBytes(server.totalMemory) : undefined;
  const diskTotal = server.totalDisk ? formatBytes(server.totalDisk) : undefined;
  return (
    <Link href={`/servers/${server.id}`} className="group rounded-2xl border border-[var(--color-border)] bg-surface p-5 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[var(--shadow-level-1)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-primary group-hover:text-brand">{server.name}</h2>
          <p className="mt-1 text-sm text-muted">Last seen {timeAgo(server.lastSeen)}</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(server.status)}`}><span className="h-2 w-2 rounded-full bg-current" />{server.status}</span>
      </div>
      <div className="mt-6 space-y-4">
        <Progress label="CPU" value={server.latest?.cpu ?? 0} />
        <Progress label="RAM" value={server.latest?.ram ?? 0} detail={ramTotal} />
        <Progress label="Disk" value={server.latest?.disk ?? 0} detail={diskTotal} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-xs text-muted">
        <span>{server.os || "Unknown OS"}</span>
        <span>·</span>
        <span>{server.cpuCores || "?"} cores</span>
        {server.hostname ? <span>· {server.hostname}</span> : null}
      </div>
    </Link>
  );
}
