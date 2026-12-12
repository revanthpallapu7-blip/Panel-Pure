"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, UserRound } from "lucide-react";

export default function StaffLoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      router.replace("/staff");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally { setLoading(false); }
  }

  return <main className="staff-login-shell">
    <section className="staff-login-brand">
      <img src="/panel-pure-logo-v2.webp" alt="Panel Pure" />
      <span>FIELD TEAM PORTAL</span>
      <h1>Good work.<br /><em>Proven on site.</em></h1>
      <p>Your daily jobs, site instructions and cleaning proof—all in one place.</p>
    </section>
    <section className="staff-login-panel">
      <div className="staff-login-card">
        <span className="staff-eyebrow">EMPLOYEE ACCESS</span>
        <h2>Sign in to your workday</h2>
        <p>Use your team name and the employee password provided by your administrator.</p>
        <form onSubmit={submit}>
          <label htmlFor="staff-name">Your name</label>
          <div className="staff-input"><UserRound size={17} /><input id="staff-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your team name" autoComplete="username" required /></div>
          <label htmlFor="staff-password">Employee password</label>
          <div className="staff-input"><LockKeyhole size={17} /><input id="staff-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter employee password" autoComplete="current-password" required /></div>
          {error ? <div className="staff-error">{error}</div> : null}
          <button className="staff-primary" disabled={loading || !name.trim() || !password}>{loading ? "Signing in..." : "Open my jobs"} <ArrowRight size={17} /></button>
        </form>
        <a className="staff-admin-link" href="/login">Administrator sign in</a>
      </div>
    </section>
  </main>;
}
