"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Camera, CheckCircle2, Clock3, LogOut, MapPin, RefreshCw, UploadCloud, Bell, Wallet, Trash2, X } from "lucide-react";
import type { DataRow } from "@/lib/types";

type Job = DataRow & { beforePhotos?: string; afterPhotos?: string };
function photos(value: unknown): string[] {
  try { const parsed = JSON.parse(String(value || "[]")); return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : []; }
  catch { return []; }
}
function PhotoStrip({ paths, label, onRemove, disabled }: { paths: string[]; label: string; onRemove: (path: string) => void; disabled?: boolean }) {
  if (!paths.length) return <p className="staff-no-photos">No {label.toLowerCase()} photos uploaded yet.</p>;
  return <div className="staff-photo-grid">{paths.map((path, index) => <div className="staff-photo-item" key={path}><a href={`/api/staff/photo?pathname=${encodeURIComponent(path)}`} target="_blank" rel="noreferrer"><img src={`/api/staff/photo?pathname=${encodeURIComponent(path)}`} alt={label + " " + (index + 1)} /><span>{label} {index + 1}</span></a><button type="button" className="staff-remove-photo" onClick={() => onRemove(path)} disabled={disabled} aria-label={"Remove " + label + " photo " + (index + 1)} title="Remove photo"><X size={14} /></button></div>)}</div>;
}

export default function StaffDashboard({ employee }: { employee: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [wages, setWages] = useState<DataRow[]>([]);
  const [alertMessage, setAlertMessage] = useState("");
  const knownAssignments = useRef<Map<string, string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadJobs() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/staff/jobs", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load jobs.");
      const nextJobs = result.jobs || [];
      if (knownAssignments.current) {
        const newlyAssigned = nextJobs.filter((job: Job) => {
          const previous = knownAssignments.current?.get(job.id) || "";
          const names = previous.split(/[,;\\n]/).map((name) => name.trim().toLowerCase());
          return !names.includes(String(result.employee || "").trim().toLowerCase());
        });
        if (newlyAssigned.length) {
          const first = newlyAssigned[0];
          const notice = newlyAssigned.length === 1 ? "New job assigned: " + (first.client || first.site || "Site visit") : newlyAssigned.length + " new jobs have been assigned.";
          setAlertMessage(notice);
          if ("Notification" in window && Notification.permission === "granted") new Notification("Panel Pure · New work assigned", { body: notice });
        }
      }
      knownAssignments.current = new Map(nextJobs.map((job: Job) => [job.id, String(job.assigned || result.employee || "")]));
      setJobs(nextJobs);
      setWages(result.wages || []);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load jobs."); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    void loadJobs();
    const timer = window.setInterval(() => { void loadJobs(); }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  async function enableNotifications() {
    if (!("Notification" in window)) { setError("This browser does not support desktop notifications."); return; }
    const permission = await Notification.requestPermission();
    if (permission === "granted") setMessage("Assignment notifications enabled on this device.");
    else setError("Notifications are blocked. Allow them in your browser settings.");
  }

  async function updateStatus(job: Job, status: string) {
    setBusy(job.id); setMessage(""); setError("");
    try {
      const response = await fetch("/api/staff/jobs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id, status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update status.");
      setJobs((current) => current.map((item) => item.id === job.id ? result.job : item));
      setMessage("Job status updated.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Update failed."); }
    finally { setBusy(""); }
  }

  async function upload(job: Job, phase: "before" | "after", file?: File) {
    if (!file) return;
    setBusy(job.id + phase); setMessage(""); setError("");
    try {
      const form = new FormData();
      form.set("jobId", job.id);
      form.set("phase", phase);
      form.set("photo", file);
      const response = await fetch("/api/staff/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Photo upload failed.");
      setJobs((current) => current.map((item) => item.id === job.id ? { ...item, [phase === "before" ? "beforePhotos" : "afterPhotos"]: JSON.stringify(result.photos) } : item));
      setMessage((phase === "before" ? "Before-cleaning" : "After-cleaning") + " photo uploaded.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Photo upload failed."); }
    finally { setBusy(""); }
  }

  async function removePhoto(job: Job, phase: "before" | "after", pathname: string) {
    if (!window.confirm("Remove this " + phase + "-cleaning photo? You can upload another one afterwards.")) return;
    setBusy(job.id + phase); setMessage(""); setError("");
    try {
      const response = await fetch("/api/staff/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId: job.id, phase, pathname }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to remove photo.");
      setJobs((current) => current.map((item) => item.id === job.id ? { ...item, [phase === "before" ? "beforePhotos" : "afterPhotos"]: JSON.stringify(result.photos) } : item));
      setMessage("Photo removed. You can upload a replacement now.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to remove photo."); }
    finally { setBusy(""); }
  }

  async function deleteJob(job: Job) {
    const label = String(job.client || job.site || "this job");
    if (!window.confirm("Delete the assigned job for " + label + "? This cannot be undone.")) return;
    setBusy(job.id + "delete"); setMessage(""); setError("");
    try {
      const response = await fetch("/api/staff/jobs", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: job.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete job.");
      setJobs((current) => current.filter((item) => item.id !== job.id));
      setMessage("Assigned job deleted.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Delete failed."); }
    finally { setBusy(""); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/staff/login";
  }

  const activeCount = jobs.filter((job) => job.status !== "Completed" && job.status !== "Cancelled").length;
  const completedCount = jobs.filter((job) => job.status === "Completed").length;
  return <main className="staff-shell">
    <header className="staff-topbar">
      <div className="staff-brand"><img src="/panel-pure-logo-v2.webp" alt="Panel Pure" /><span>FIELD OPERATIONS</span></div>
      <div className="staff-account"><div><b>{employee}</b><small>Employee account</small></div><button onClick={logout} aria-label="Sign out"><LogOut size={17} /></button></div>
    </header>
    <section className="staff-content">
      <div className="staff-welcome"><div><span className="staff-eyebrow">YOUR WORKSPACE</span><h1>Today's work, clearly planned.</h1><p>View assigned sites, record cleaning progress and upload photo proof.</p></div><button className="staff-refresh" onClick={() => void loadJobs()} disabled={loading}><RefreshCw size={16} /> Refresh</button></div>
      <div className="staff-toolbar-actions">
        <button className="staff-refresh" onClick={() => void enableNotifications()}><Bell size={15} /> Enable alerts</button>
        <span>Auto-refreshes every 30 seconds while this page is open.</span>
      </div>
      {alertMessage ? <div className="staff-assignment-alert"><Bell size={17} /><div><b>New work assigned</b><span>{alertMessage}</span></div><button onClick={() => setAlertMessage("")} aria-label="Dismiss notification">×</button></div> : null}
      <div className="staff-stats">
        <div><CalendarDays size={18} /><span>Assigned jobs</span><b>{jobs.length}</b></div>
        <div><Clock3 size={18} /><span>To complete</span><b>{activeCount}</b></div>
        <div><CheckCircle2 size={18} /><span>Completed</span><b>{completedCount}</b></div>
      </div>
      {message ? <div className="staff-success">{message}</div> : null}
      {error ? <div className="staff-error staff-banner">{error}</div> : null}
      <section className="staff-wages">
        <div className="staff-wages-heading"><div><span className="staff-eyebrow">PAYMENT HISTORY</span><h2><Wallet size={18} /> My wages</h2><p>Wage payments recorded by the Panel Pure administrator.</p></div><b>₹{wages.filter((row) => row.status === "Paid").reduce((sum, row) => sum + Number(row.amount || 0), 0).toLocaleString("en-IN")}</b></div>
        {wages.length ? <div className="staff-wage-list">{wages.map((wage) => <div className="staff-wage-row" key={wage.id}><div><b>{wage.title || "Wage payment"}</b><span>{wage.wagePeriod ? String(wage.wagePeriod) + " · " : ""}{wage.date || "Date not set"}{wage.paymentMethod ? " · " + wage.paymentMethod : ""}</span></div><strong>₹{Number(wage.amount || 0).toLocaleString("en-IN")}</strong><em className={wage.status === "Paid" ? "is-paid" : ""}>{wage.status || "Pending"}</em></div>)}</div> : <p className="staff-no-wages">No wage payments have been recorded yet.</p>}
      </section>
      <div className="staff-section-heading"><div><h2>My assigned jobs</h2><p>Only work assigned to your team account appears here.</p></div></div>
      {loading ? <div className="staff-empty">Loading your assigned jobs…</div> : jobs.length === 0 ? <div className="staff-empty"><CheckCircle2 size={27} /><b>No jobs assigned yet</b><span>Your administrator will assign work here when it is scheduled.</span></div> : <div className="staff-job-list">
        {jobs.map((job) => {
          const before = photos(job.beforePhotos);
          const after = photos(job.afterPhotos);
          const complete = job.status === "Completed";
          return <article className="staff-job-card" key={job.id}>
            <div className="staff-job-head"><div><span className="staff-job-date">{job.date || "Date not set"} {job.time ? "· " + job.time : ""}</span><h3>{job.client || "Client site"}</h3><p><MapPin size={14} /> {job.site || job.address || "Site address not provided"} {job.address || job.site ? <a className="staff-open-map" href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(String(job.address || job.site))} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>Open in Maps</a> : null}</p></div><span className={"staff-status " + (complete ? "is-complete" : job.status === "In Progress" ? "is-progress" : "")}>{job.status || "Scheduled"}</span></div>
            {job.address ? <div className="staff-site-address">{job.address}</div> : null}
            <div className="staff-job-meta"><span>Panels <b>{job.panels || "—"}</b></span><span>Assigned <b>{job.assigned || employee}</b></span></div>
            {job.notes ? <div className="staff-instructions"><b>Site instructions</b><p>{job.notes}</p></div> : null}
            <div className="staff-proof-section">
              <div className="staff-proof-head"><Camera size={16} /><b>Cleaning photo proof</b><span>{before.length + after.length} uploaded</span></div>
              <div className="staff-proof-columns">
                <div className="staff-proof-block"><div><b>Before cleaning</b><span>{before.length} photos</span></div><PhotoStrip paths={before} label="Before" onRemove={(path) => void removePhoto(job, "before", path)} disabled={busy === job.id + "before"} /><label className="staff-upload-button"><UploadCloud size={15} /> Upload before photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={async (event) => { const selected = Array.from(event.target.files || []); event.currentTarget.value = ""; for (const file of selected) await upload(job, "before", file); }} disabled={busy.startsWith(job.id)} /></label></div>
                <div className="staff-proof-block"><div><b>After cleaning</b><span>{after.length} photos</span></div><PhotoStrip paths={after} label="After" onRemove={(path) => void removePhoto(job, "after", path)} disabled={busy === job.id + "after"} /><label className="staff-upload-button"><UploadCloud size={15} /> Upload after photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={async (event) => { const selected = Array.from(event.target.files || []); event.currentTarget.value = ""; for (const file of selected) await upload(job, "after", file); }} disabled={busy.startsWith(job.id)} /></label></div>
              </div>
            </div>
            <div className="staff-job-actions">
              {job.status !== "In Progress" && !complete ? <button className="staff-secondary" onClick={() => void updateStatus(job, "In Progress")} disabled={busy === job.id}>Mark started</button> : null}
              {job.status === "In Progress" ? <button className="staff-secondary" onClick={() => void updateStatus(job, "Scheduled")} disabled={busy === job.id}>Undo start · Reset to scheduled</button> : null}
              {!complete ? <button className="staff-primary" onClick={() => void updateStatus(job, "Completed")} disabled={busy === job.id || before.length === 0 || after.length === 0}>{busy === job.id ? "Saving…" : "Mark job completed"} <CheckCircle2 size={16} /></button> : <span className="staff-completed-note"><CheckCircle2 size={16} /> Job completed</span>}
              <button className="staff-delete-job" onClick={() => void deleteJob(job)} disabled={busy === job.id + "delete"}><Trash2 size={15}/> {busy === job.id + "delete" ? "Deleting…" : "Delete job"}</button>
            </div>
            {!complete && (!before.length || !after.length) ? <small className="staff-proof-reminder">Upload at least one before and one after photo to complete this job.</small> : null}
          </article>;
        })}
      </div>}
      <footer className="staff-footer">PANEL PURE · SOLAR CARE & MAINTENANCE · HYDERABAD</footer>
    </section>
  </main>;
}
