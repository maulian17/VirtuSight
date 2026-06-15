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
    <main className="hero-radial grid min-h-screen place-items-center bg-background px-4 text-foreground">
      <form onSubmit={submit} className="fade-up w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-surface p-8 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
        <Logo />
        <div className="mt-10 space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-primary">Sign in</h1>
          <p className="text-sm text-secondary">Use dashboard password. Default hint: <span className="font-mono text-brand">abcd1234</span></p>
        </div>
        <label className="mt-8 block text-sm font-medium text-secondary" htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-[var(--color-border)] bg-surface px-4 py-3 text-primary outline-none transition duration-150 focus:border-brand focus:shadow-[var(--ring-focus)]" autoFocus required />
        {error ? <p className="mt-4 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">! {error}</p> : null}
        <button disabled={loading} className="mt-6 w-full rounded-full bg-brand px-4 py-3 font-semibold text-primary shadow-[var(--shadow-mint-glow)] transition hover:-translate-y-0.5 hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
