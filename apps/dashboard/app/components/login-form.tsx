"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!response.ok) {
      setError("Password rejected. Default is abcd1234 unless changed.");
      return;
    }
    // Hard reload so the session cookie is guaranteed to be in the request
    // to /. router.replace + router.refresh can race with browser cookie
    // storage and the middleware will redirect back to /login if it
    // doesn't see the cookie.
    window.location.href = "/";
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,#064e3b33,transparent_40%),#09090b] px-4 text-zinc-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/80 p-8 shadow-2xl shadow-black/40 backdrop-blur">
        <Logo />
        <div className="mt-10 space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-white">Sign in</h1>
          <p className="text-sm text-zinc-400">Use dashboard password. Default hint: <span className="font-mono text-emerald-300">abcd1234</span></p>
        </div>
        <label className="mt-8 block text-sm font-medium text-zinc-300" htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none ring-emerald-400/30 focus:border-emerald-400 focus:ring-4" autoFocus required />
        {error ? <p className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p> : null}
        <button disabled={loading} className="mt-6 w-full rounded-2xl bg-emerald-400 px-4 py-3 font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
