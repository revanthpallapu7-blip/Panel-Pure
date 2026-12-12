"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ArrowRight, SunMedium } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      if (!response.ok) throw new Error("Incorrect password. Please try again.");
      router.replace("/dashboard");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-shell">
      <div className="login-art">
        <div className="login-art-inner">
          <div className="brand-lockup brand-lockup-light">
            <div className="brand-placeholder"><SunMedium size={25} /></div>
            <div><strong>PANEL PURE</strong><span>SOLAR CARE & MAINTENANCE</span></div>
          </div>
          <div className="login-message">
            <span className="eyebrow eyebrow-light">OPERATIONS, IN CONTROL</span>
            <h1>Every panel.<br />Every site.<br /><em>Every detail.</em></h1>
            <p>One workspace to manage your solar cleaning operations, clients, schedules and performance.</p>
          </div>
          <div className="login-art-footer"><span>HYDERABAD, INDIA</span><span>BUILT FOR BETTER GENERATION</span></div>
        </div>
        <div className="login-orb login-orb-one" /><div className="login-orb login-orb-two" />
      </div>
      <div className="login-panel">
        <div className="login-panel-top"><div className="brand-placeholder brand-placeholder-small"><SunMedium size={20} /></div><span>SECURE WORKSPACE</span></div>
        <div className="login-form-wrap">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to Panel Pure</h2>
          <p className="muted">Enter your administrator password to continue.</p>
          <form onSubmit={submit} className="login-form">
            <label htmlFor="password">Administrator password</label>
            <div className="password-field"><LockKeyhole size={17} /><input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required /></div>
            {error ? <p className="form-error">{error}</p> : null}
            <button className="primary-button login-button" type="submit" disabled={loading || !password}>{loading ? "Signing in..." : "Continue"}<ArrowRight size={17} /></button>
          </form>
        </div>
        <div className="login-panel-footer">PRIVATE ACCESS · PANEL PURE OPERATIONS</div>
      </div>
    </main>
  );
}