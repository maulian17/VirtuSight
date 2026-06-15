"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Logo } from "./ui";

export function NewServerForm() {
  const [name, setName] = useState("");
  const [hostname, setHostname] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ token: string; command: string } | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/servers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, hostname: hostname || undefined, tags: tags.split(",").map((t) => t.trim()).filter(Boolean) }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.detail || "Could not add server");
      return;
    }
    setResult({ token: data.server.ingestToken, command: data.agent_command });
  }

  return (
    <main className="hero-radial min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between"><Logo /><Link href="/" className="text-sm text-brand hover:text-brand/80">Back</Link></div>
        <form onSubmit={submit} className="fade-up rounded-2xl border border-[var(--color-border)] bg-surface p-6 shadow-[var(--shadow-card)]">
          <h1 className="text-3xl font-semibold text-primary">Add server</h1>
          <p className="mt-2 text-secondary">Create agent ingest token and install command. Agent posts metrics every cycle; dashboard refreshes live.</p>
          <div className="mt-8 grid gap-5">
            <Field label="Name" value={name} onChange={setName} placeholder="shicistudio" required />
            <Field label="Hostname" value={hostname} onChange={setHostname} placeholder="vps.example.com" />
            <Field label="Tags" value={tags} onChange={setTags} placeholder="production, web" />
          </div>
          {error ? <p className="mt-5 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-danger">{error}</p> : null}
          <button className="mt-6 rounded-full bg-brand px-5 py-3 font-semibold text-primary shadow-[var(--shadow-mint-glow)] transition hover:-translate-y-0.5 hover:bg-brand/90">Create server</button>
        </form>
        {result ? <div className="fade-up mt-6 rounded-2xl border border-brand/20 bg-brand/5 p-6 shadow-[var(--shadow-card)]"><h2 className="text-xl font-semibold text-primary">Ingest token</h2><Token value={result.token} /><h3 className="mt-6 text-sm font-medium text-secondary">Install command</h3><Token value={result.command} multiline /></div> : null}
      </div>
    </main>
  );
}

function Field({ label, value, onChange, placeholder, required }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; required?: boolean }) {
  return <label className="block text-sm font-medium text-secondary">{label}<input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-surface px-4 py-3 text-primary outline-none transition duration-150 focus:border-brand focus:shadow-[var(--ring-focus)]" /></label>;
}

function Token({ value, multiline }: { value: string; multiline?: boolean }) {
  return <div className="mt-3 flex gap-3"><code className={`flex-1 overflow-auto rounded-2xl bg-primary/5 p-4 font-mono text-sm text-primary ${multiline ? "whitespace-pre-wrap" : "whitespace-nowrap"}`}>{value}</code><button onClick={() => navigator.clipboard.writeText(value)} className="h-12 rounded-full border border-[var(--color-border)] px-4 text-sm font-medium text-secondary transition hover:border-brand/30 hover:text-primary">Copy</button></div>;
}
