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
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between"><Logo /><Link href="/" className="text-sm text-emerald-300 hover:text-emerald-200">Back</Link></div>
        <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6">
          <h1 className="text-3xl font-semibold text-white">Add server</h1>
          <p className="mt-2 text-zinc-400">Create agent ingest token and install command.</p>
          <div className="mt-8 grid gap-5">
            <Field label="Name" value={name} onChange={setName} placeholder="shicistudio" required />
            <Field label="Hostname" value={hostname} onChange={setHostname} placeholder="vps.example.com" />
            <Field label="Tags" value={tags} onChange={setTags} placeholder="production, web" />
          </div>
          {error ? <p className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-red-200">{error}</p> : null}
          <button className="mt-6 rounded-xl bg-emerald-400 px-5 py-3 font-semibold text-zinc-950 hover:bg-emerald-300">Create server</button>
        </form>
        {result ? <div className="mt-6 rounded-3xl border border-emerald-400/30 bg-emerald-400/10 p-6"><h2 className="text-xl font-semibold text-white">Ingest token</h2><Token value={result.token} /><h3 className="mt-6 text-sm font-medium text-zinc-300">Install command</h3><Token value={result.command} multiline /></div> : null}
      </div>
    </main>
  );
}

function Field({ label, value, onChange, placeholder, required }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; required?: boolean }) {
  return <label className="block text-sm font-medium text-zinc-300">{label}<input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-400" /></label>;
}

function Token({ value, multiline }: { value: string; multiline?: boolean }) {
  return <div className="mt-3 flex gap-3"><code className={`flex-1 overflow-auto rounded-2xl bg-zinc-950 p-4 text-sm text-emerald-200 ${multiline ? "whitespace-pre-wrap" : "whitespace-nowrap"}`}>{value}</code><button onClick={() => navigator.clipboard.writeText(value)} className="h-12 rounded-xl border border-zinc-700 px-4 text-sm font-medium text-zinc-200 hover:bg-zinc-900">Copy</button></div>;
}
