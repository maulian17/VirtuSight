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
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="flex flex-wrap gap-3">
            <Link href="/settings" className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-900">Settings</Link>
            <Link href="/servers/new" className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-300">Add Server</Link>
            <button onClick={logout} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-900">Logout</button>
          </div>
        </header>
        <section className="py-8">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Real-time monitoring of {servers.length} servers</h1>
        </section>
        {loading ? <p className="text-zinc-400">Loading servers...</p> : servers.length === 0 ? <EmptyState /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{servers.map((server) => <ServerCard key={server.id} server={server} />)}</div>}
      </div>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/50 p-10 text-center">
      <h2 className="text-2xl font-semibold text-white">No servers yet</h2>
      <p className="mt-2 text-zinc-400">Register first VPS and agent token appears here.</p>
      <Link href="/servers/new" className="mt-6 inline-flex rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-zinc-950 hover:bg-emerald-300">Add Server</Link>
    </div>
  );
}

function ServerCard({ server }: { server: ServerSummary }) {
  const ramTotal = server.totalMemory ? formatBytes(server.totalMemory) : undefined;
  const diskTotal = server.totalDisk ? formatBytes(server.totalDisk) : undefined;
  return (
    <Link href={`/servers/${server.id}`} className="group rounded-3xl border border-white/10 bg-zinc-900/70 p-5 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white group-hover:text-emerald-200">{server.name}</h2>
          <p className="mt-1 text-sm text-zinc-500">Last seen {timeAgo(server.lastSeen)}</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(server.status)}`}><span className="h-2 w-2 rounded-full bg-current" />{server.status}</span>
      </div>
      <div className="mt-6 space-y-4">
        <Progress label="CPU" value={server.latest?.cpu ?? 0} />
        <Progress label="RAM" value={server.latest?.ram ?? 0} detail={ramTotal} />
        <Progress label="Disk" value={server.latest?.disk ?? 0} detail={diskTotal} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-xs text-zinc-500">
        <span>{server.os || "Unknown OS"}</span>
        <span>·</span>
        <span>{server.cpuCores || "?"} cores</span>
        {server.hostname ? <span>· {server.hostname}</span> : null}
      </div>
    </Link>
  );
}
