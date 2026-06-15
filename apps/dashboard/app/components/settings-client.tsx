"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { ServerSummary } from "./types";
import { Logo } from "./ui";

export function SettingsClient() {
  const [servers, setServers] = useState<(ServerSummary & { ingestToken: string })[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { fetch("/api/settings", { cache: "no-store" }).then((r) => r.json()).then((d) => setServers(d.servers || [])); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (newPassword !== confirm) { setMessage("New passwords do not match"); return; }
    const response = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
    const data = await response.json();
    setMessage(response.ok ? "Password updated" : data.detail || "Could not update password");
    if (response.ok) { setCurrentPassword(""); setNewPassword(""); setConfirm(""); }
  }

  return (
    <main className="hero-radial min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between"><Logo /><Link href="/" className="text-sm text-brand hover:text-brand/80">Back</Link></div>
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={submit} className="fade-up rounded-2xl border border-[var(--color-border)] bg-surface p-6 shadow-[var(--shadow-card)]">
            <h1 className="text-2xl font-semibold text-primary">Change password</h1>
            <div className="mt-6 space-y-4">
              <Password label="Current password" value={currentPassword} onChange={setCurrentPassword} />
              <Password label="New password" value={newPassword} onChange={setNewPassword} />
              <Password label="Confirm new password" value={confirm} onChange={setConfirm} />
            </div>
            {message ? <p className="mt-5 rounded-xl border border-[var(--color-border)] bg-primary/5 px-4 py-3 text-sm text-secondary">{message}</p> : null}
            <button className="mt-6 rounded-full bg-brand px-5 py-3 font-semibold text-primary shadow-[var(--shadow-mint-glow)] transition hover:-translate-y-0.5 hover:bg-brand/90">Save</button>
          </form>
          <section className="fade-up rounded-2xl border border-[var(--color-border)] bg-surface p-6 shadow-[var(--shadow-card)]" style={{ animationDelay: "100ms" }}>
            <h2 className="text-2xl font-semibold text-primary">Agent tokens</h2>
            <div className="mt-6 space-y-4">{servers.length ? servers.map((s) => <div key={s.id} className="rounded-2xl border border-[var(--color-border)] bg-primary/5 p-4"><p className="font-medium text-primary">{s.name}</p><div className="mt-3 flex gap-2"><code className="flex-1 overflow-auto rounded-xl bg-surface p-3 font-mono text-xs text-primary">{s.ingestToken}</code><button onClick={() => navigator.clipboard.writeText(s.ingestToken)} className="rounded-full border border-[var(--color-border)] px-3 text-sm text-secondary transition hover:border-brand/30 hover:text-primary">Copy</button></div></div>) : <p className="text-secondary">No servers yet.</p>}</div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Password({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return <label className="block text-sm font-medium text-secondary">{label}<input type="password" value={value} onChange={(e) => onChange(e.target.value)} required className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-surface px-4 py-3 text-primary outline-none transition duration-150 focus:border-brand focus:shadow-[var(--ring-focus)]" /></label>;
}
