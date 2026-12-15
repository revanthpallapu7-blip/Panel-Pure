"use client";

import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Banknote, BarChart3,
  CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, ClipboardCheck, Clock3, ExternalLink, FileText, Filter, FolderKanban, Gauge,
  HandCoins, LayoutDashboard, ListChecks, LogOut, Menu, MoreHorizontal,
  Plus, Search, Settings, ShieldCheck, SunMedium, StickyNote, Users, Wallet, Wrench,
  X, Download, MapPin, Phone, Mail, PanelTop, Building2, CalendarClock,
  ClipboardList, TrendingUp, UserRound, CircleDollarSign, BriefcaseBusiness, Link2
} from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { AppData, CollectionKey, DataRow } from "@/lib/types";
import MobileBottomNav from "@/components/mobile-bottom-nav";

type ModuleKey =
  | "overview" | "leads" | "coldcalls" | "clients" | "work" | "inspections"
  | "quotations" | "contracts" | "operations" | "finance" | "tasks"
  | "reports" | "settings" | "links" | "notes" | "prospects";

type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "time" | "textarea" | "select";
  placeholder?: string;
  options?: string[];
  required?: boolean;
};

const navGroups: { title: string; items: { key: ModuleKey; label: string; icon: typeof LayoutDashboard }[] }[] = [
  { title: "WORKSPACE", items: [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "leads", label: "Leads", icon: TrendingUp },
    { key: "coldcalls", label: "Cold call planner", icon: Phone },
    { key: "prospects", label: "AI Prospect Finder", icon: Search },
    { key: "clients", label: "Clients", icon: Users },
    { key: "work", label: "Work scheduled", icon: CalendarClock },
    { key: "inspections", label: "Inspections", icon: ClipboardCheck },
    { key: "notes", label: "NOTE", icon: StickyNote }
  ]},
  { title: "MANAGEMENT", items: [
    { key: "quotations", label: "Quotation tracker", icon: FileText },
    { key: "contracts", label: "Contracts", icon: BriefcaseBusiness },
    { key: "operations", label: "Operations", icon: Wrench },
    { key: "tasks", label: "Tasks", icon: ListChecks }
  ]},
  { title: "INSIGHTS", items: [
    { key: "finance", label: "Finance", icon: Wallet },
    { key: "reports", label: "Reports", icon: BarChart3 },
    { key: "links", label: "Links", icon: Link2 }
  ]}
];

const moduleInfo: Record<ModuleKey, { title: string; description: string; collection?: CollectionKey; action?: string }> = {
  overview: { title: "Overview", description: "Your operations at a glance." },
  leads: { title: "Leads", description: "Track prospects from first contact to conversion.", collection: "leads", action: "Add lead" },
  coldcalls: { title: "Cold Call Planner", description: "Save company contacts and organise every sales call and follow-up.", action: "Add prospect" },
  clients: { title: "Clients", description: "Keep your customer and site records in one place.", collection: "clients", action: "Add client" },
  work: { title: "Work scheduled", description: "Plan site visits, assign crews and track cleaning jobs.", collection: "work", action: "Schedule work" },
  inspections: { title: "Inspections", description: "Record site assessments and survey findings.", collection: "inspections", action: "Add inspection" },
  quotations: { title: "Quotation tracker", description: "Follow up on quotations and negotiation stages.", collection: "quotations", action: "Add quotation record" },
  contracts: { title: "Contracts", description: "Monitor active service agreements and renewals.", collection: "contracts", action: "Add contract" },
  operations: { title: "Operations", description: "Track field execution, teams and service delivery.", collection: "operations", action: "Add operation" },
  finance: { title: "Finance", description: "Monitor invoices, collections and operating expenses.", collection: "finance", action: "Add finance entry" },
  tasks: { title: "Tasks", description: "Keep follow-ups and internal actions moving.", collection: "tasks", action: "Add task" },
  reports: { title: "Reports", description: "Review performance and export your business records." },
  settings: { title: "Settings", description: "Manage your company profile and field team." },
  links: { title: "Links", description: "Quick access to Panel Pure’s website and quotation tracker." },
  notes: { title: "NOTE", description: "Capture ideas, reminders and important business notes in one place." },
  prospects: { title: "AI Solar Prospect Finder", description: "Discover Hyderabad businesses with probable rooftop solar and find their public business contacts." }
};

const fields: Record<CollectionKey, Field[]> = {
  leads: [
    { key: "name", label: "Company name", required: true, placeholder: "Company name" },
    { key: "contactPerson", label: "Contact person" },
    { key: "designation", label: "Designation / department" },
    { key: "phone", label: "Phone", placeholder: "+91 ..." },
    { key: "email", label: "Email", placeholder: "name@company.com" },
    { key: "site", label: "Site / location", placeholder: "Industrial site, area" },
    { key: "capacity", label: "Plant capacity (kW)", type: "number" },
    { key: "source", label: "Lead source", placeholder: "Google Maps, referral..." },
    { key: "status", label: "Sales stage", type: "select", options: ["New", "Contacted", "Site visit planned", "Quotation sent", "Negotiation", "Won", "Lost"] },
    { key: "callDate", label: "Scheduled call date", type: "date" },
    { key: "callTime", label: "Scheduled call time", type: "time" },
    { key: "callOutcome", label: "Call outcome", type: "select", options: ["Not called yet", "No answer", "Call back requested", "Interested", "Not interested", "Meeting / site visit", "Quotation requested"] },
    { key: "nextFollowup", label: "Next follow-up date", type: "date" },
    { key: "notes", label: "Company / call notes", type: "textarea" }
  ],
  clients: [
    { key: "name", label: "Client / company", required: true },
    { key: "contact", label: "Contact person" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "site", label: "Site name" },
    { key: "address", label: "Site address", type: "textarea" },
    { key: "capacity", label: "Plant capacity (kW)", type: "number" },
    { key: "panels", label: "Panel count", type: "number" },
    { key: "status", label: "Relationship", type: "select", options: ["Active", "Prospect", "Inactive"] },
    { key: "notes", label: "Notes", type: "textarea" }
  ],
  work: [
    { key: "client", label: "Client", required: true, placeholder: "Client / company name" },
    { key: "site", label: "Site name", required: true },
    { key: "address", label: "Site address", type: "textarea" },
    { key: "date", label: "Work date", type: "date", required: true },
    { key: "time", label: "Start time", type: "time" },
    { key: "assigned", label: "Assigned workers", placeholder: "Worker 1, Worker 2" },
    { key: "panels", label: "Panel count", type: "number" },
    { key: "status", label: "Job status", type: "select", options: ["Scheduled", "In Progress", "Completed", "Cancelled"] },
    { key: "notes", label: "Job notes", type: "textarea", placeholder: "Access, water availability, safety notes..." }
  ],
  inspections: [
    { key: "client", label: "Client / prospect", required: true },
    { key: "site", label: "Site name" },
    { key: "location", label: "Site location / address", type: "textarea", placeholder: "Enter site address or paste a Google Maps link" },
    { key: "date", label: "Inspection date", type: "date" },
    { key: "capacity", label: "Plant capacity (kW)", type: "number" },
    { key: "panels", label: "Panel count", type: "number" },
    { key: "water", label: "Water availability", type: "select", options: ["Available", "Not available", "To be checked"] },
    { key: "status", label: "Status", type: "select", options: ["Planned", "Visited", "Report pending", "Completed"] },
    { key: "findings", label: "Findings / requirements", type: "textarea" }
  ],
  quotations: [
    { key: "client", label: "Client", required: true },
    { key: "site", label: "Site" },
    { key: "date", label: "Quotation date", type: "date" },
    { key: "amount", label: "Quoted amount (₹)", type: "number" },
    { key: "frequency", label: "Service frequency", placeholder: "Monthly, once in 2 months..." },
    { key: "status", label: "Status", type: "select", options: ["Draft", "Sent", "Discussion", "Negotiation", "Accepted", "Rejected", "Closed lost"] },
    { key: "followup", label: "Next follow-up", type: "date" },
    { key: "notes", label: "Notes", type: "textarea" }
  ],
  contracts: [
    { key: "client", label: "Client", required: true },
    { key: "site", label: "Site" },
    { key: "start", label: "Start date", type: "date" },
    { key: "end", label: "Renewal / end date", type: "date" },
    { key: "value", label: "Contract value (₹)", type: "number" },
    { key: "frequency", label: "Service frequency" },
    { key: "status", label: "Status", type: "select", options: ["Active", "Renewal due", "Completed", "On hold", "Cancelled"] },
    { key: "notes", label: "Notes", type: "textarea" }
  ],
  operations: [
    { key: "job", label: "Job / activity", required: true },
    { key: "client", label: "Client / site" },
    { key: "date", label: "Date", type: "date" },
    { key: "assigned", label: "Assigned team" },
    { key: "status", label: "Status", type: "select", options: ["Planned", "In Progress", "Completed", "Blocked"] },
    { key: "cost", label: "Cost (₹)", type: "number" },
    { key: "notes", label: "Notes", type: "textarea" }
  ],
  finance: [
    { key: "title", label: "Payment / entry title", required: true, placeholder: "Daily wage, weekly wage, travel..." },
    { key: "category", label: "Category", type: "select", options: ["Business expense", "Employee wage"] },
    { key: "employee", label: "Employee name", placeholder: "Use the exact Field Team Member name" },
    { key: "wagePeriod", label: "Wage period", placeholder: "e.g. 1–7 Dec 2026" },
    { key: "daysWorked", label: "Days worked", type: "number" },
    { key: "ratePerDay", label: "Rate per day (₹)", type: "number" },
    { key: "client", label: "Client / vendor" },
    { key: "date", label: "Payment date", type: "date" },
    { key: "type", label: "Entry type", type: "select", options: ["Expense", "Income", "Invoice", "Collection"] },
    { key: "amount", label: "Amount paid / due (₹)", type: "number", required: true },
    { key: "paymentMethod", label: "Payment method", type: "select", options: ["Cash", "UPI", "Bank transfer", "Other"] },
    { key: "reference", label: "Transaction reference", placeholder: "UPI ID / transaction reference (optional)" },
    { key: "status", label: "Payment status", type: "select", options: ["Paid", "Pending", "Part paid", "Overdue"] },
    { key: "notes", label: "Notes", type: "textarea" }
  ],
  tasks: [
    { key: "title", label: "Task", required: true },
    { key: "assigned", label: "Assigned to" },
    { key: "due", label: "Due date", type: "date" },
    { key: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High", "Urgent"] },
    { key: "status", label: "Status", type: "select", options: ["To do", "In Progress", "Completed", "Blocked"] },
    { key: "notes", label: "Notes", type: "textarea" }
  ]
};

const displayFields: Record<CollectionKey, string[]> = {
  leads: ["name", "contactPerson", "phone", "site", "capacity", "status", "callDate", "callTime", "callOutcome", "nextFollowup"],
  clients: ["name", "contact", "phone", "site", "capacity", "status"],
  work: ["client", "site", "date", "time", "assigned", "panels", "status", "beforePhotos", "afterPhotos"],
  inspections: ["client", "site", "location", "date", "capacity", "panels", "status"],
  quotations: ["client", "site", "date", "amount", "frequency", "status", "followup"],
  contracts: ["client", "site", "start", "end", "value", "status"],
  operations: ["job", "client", "date", "assigned", "status", "cost"],
  finance: ["title", "category", "employee", "wagePeriod", "date", "type", "amount", "paymentMethod", "status"],
  tasks: ["title", "assigned", "due", "priority", "status"]
};

const labelFor: Record<string, string> = { ...Object.fromEntries(
  Object.values(fields).flat().map((field) => [field.key, field.label])
), beforePhotos: "Before photos", afterPhotos: "After photos" };

const today = () => new Date().toISOString().slice(0, 10);
const money = (value: unknown) => "₹" + (Number(value || 0)).toLocaleString("en-IN", { maximumFractionDigits: 0 });
const shortDate = (value: unknown) => {
  if (!value) return "—";
  const date = new Date(String(value) + (String(value).length === 10 ? "T00:00:00" : ""));
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

function statusClass(value: unknown) {
  const text = String(value || "").trim().toLowerCase();
  // Check inactive before active: "inactive" contains the word "active".
  if (text === "inactive") return "status status-bad";
  if (/complete|won|paid|active|accepted|visited/.test(text)) return "status status-good";
  if (/cancel|lost|overdue|blocked|urgent|reject/.test(text)) return "status status-bad";
  if (/progress|negotiat|discussion|pending|planned|sent|renewal/.test(text)) return "status status-warn";
  return "status";
}

function PhotoProofLinks({ value }: { value: unknown }) {
  let paths: string[] = [];
  try { const parsed = JSON.parse(String(value || "[]")); if (Array.isArray(parsed)) paths = parsed.filter((item) => typeof item === "string"); } catch { /* legacy row without photo proof */ }
  if (!paths.length) return <span className="proof-empty">—</span>;
  return <a className="proof-link" href={"/api/staff/photo?pathname=" + encodeURIComponent(paths[0])} target="_blank" rel="noreferrer">{paths.length} · View</a>;
}

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
}

export default function DashboardApp({ initialData }: { initialData: AppData }) {
  const [data, setData] = useState<AppData>(initialData);
  const [active, setActive] = useState<ModuleKey>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState<{ collection: CollectionKey; row?: DataRow } | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [jobView, setJobView] = useState<"upcoming" | "calendar" | "history">("upcoming");
  const [callView, setCallView] = useState<"today" | "upcoming" | "overdue" | "all">("today");
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(today());
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [saveTime, setSaveTime] = useState("");
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(false);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const saveVersion = useRef(0);

  useEffect(() => {
    if (!dirty) return;
    const version = ++saveVersion.current;
    const snapshot = data;
    const timer = window.setTimeout(() => {
      saveQueue.current = saveQueue.current.catch(() => undefined).then(async () => {
        if (version !== saveVersion.current) return;
        setSaveState("saving");
        const response = await fetch("/api/data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: snapshot })
        });
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || "Save failed");
        }
        if (version === saveVersion.current) {
          setSaveTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
          setSaveState("saved");
          dirtyRef.current = false;
          setDirty(false);
        }
      }).catch(() => {
        if (version === saveVersion.current) setSaveState("error");
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [data, dirty]);

  const refreshInFlight = useRef(false);

  // Pull employee updates into the admin dashboard without requiring a manual refresh.
  useEffect(() => {
    let active = true;
    const refreshFromServer = async () => {
      if (!active || dirtyRef.current || saveState === "saving" || refreshInFlight.current || document.visibilityState !== "visible") return;
      refreshInFlight.current = true;
      try {
        const response = await fetch("/api/data", { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        if (active && !dirtyRef.current && result.data) setData(result.data);
      } catch {
        // Keep the current dashboard visible; the next polling cycle will retry.
      } finally {
        refreshInFlight.current = false;
      }
    };
    void refreshFromServer();
    const timer = window.setInterval(() => { void refreshFromServer(); }, 5000);
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void refreshFromServer(); };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [dirty, saveState]);

  const updateData = (updater: (current: AppData) => AppData) => {
    dirtyRef.current = true;
    setData((current) => updater(current));
    setDirty(true);
  };

  const changeModule = (key: ModuleKey) => {
    setActive(key);
    setQuery("");
    setMobileOpen(false);
  };

  const openAdd = (collection: CollectionKey) => setModal({ collection });
  const openEdit = (collection: CollectionKey, row: DataRow) => setModal({ collection, row });

  const deleteRow = (collection: CollectionKey, id: string) => {
    if (!window.confirm("Delete this record? This cannot be undone.")) return;
    updateData((current) => ({ ...current, [collection]: current[collection].filter((row) => row.id !== id) }));
  };

  const saveRow = (record: DataRow) => {
    if (!modal) return;
    const key = modal.collection;
    updateData((current) => {
      const rows = current[key];
      const index = rows.findIndex((row) => row.id === record.id);
      const next = [...rows];
      if (index >= 0) next[index] = record;
      else next.unshift(record);
      return { ...current, [key]: next };
    });
    setModal(null);
  };

  const activeInfo = moduleInfo[active];
  const collection = activeInfo.collection;
  const activeRows = collection ? data[collection] : [];
  const filteredRows = useMemo(() => {
    if (!collection) return [];
    const term = deferredQuery.trim().toLowerCase();
    if (!term) return activeRows;
    return activeRows.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(term)));
  }, [activeRows, collection, deferredQuery]);

  const { upcomingJobs, completedJobs, activeLeads, activeContracts, income, expenses } = useMemo(() => {
    const todayValue = today();
    const upcoming = data.work.filter((row) => row.status !== "Cancelled" && row.status !== "Completed" && String(row.date || "") >= todayValue)
      .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
    const completed = data.work.filter((row) => row.status === "Completed");
    const leads = data.leads.filter((row) => !["Won", "Lost"].includes(String(row.status)));
    const contracts = data.contracts.filter((row) => row.status === "Active");
    const collected = data.finance.reduce((sum, row) => sum + (["Income", "Collection"].includes(String(row.type)) && row.status === "Paid" ? Number(row.amount || 0) : 0), 0);
    const paidExpenses = data.finance.reduce((sum, row) => sum + (row.type === "Expense" && row.status === "Paid" ? Number(row.amount || 0) : 0), 0);
    return { upcomingJobs: upcoming, completedJobs: completed, activeLeads: leads, activeContracts: contracts, income: collected, expenses: paidExpenses };
  }, [data.work, data.leads, data.contracts, data.finance]);

  function exportCSV(key: CollectionKey) {
    const rows = data[key];
    const cols = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const quote = (value: unknown) => '"' + String(value ?? "").replace(/"/g, '""') + '"';
    const csv = [cols.map(quote).join(","), ...rows.map((row) => cols.map((col) => quote(row[col])).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "panel-pure-" + key + ".csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  const { year, month, calendarCells, monthName } = useMemo(() => {
    const monthDate = new Date();
    monthDate.setDate(1);
    monthDate.setMonth(monthDate.getMonth() + monthOffset);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const calendarCells = Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 }, (_, index) => {
      const day = index - firstWeekday + 1;
      return day > 0 && day <= daysInMonth ? day : null;
    });
    return { year, month, calendarCells, monthName: monthDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) };
  }, [monthOffset]);
  const jobsByDate = useMemo(() => {
    const index = new Map<string, DataRow[]>();
    for (const row of data.work) {
      if (!row.date || row.status === "Cancelled") continue;
      const date = String(row.date);
      const bucket = index.get(date);
      if (bucket) bucket.push(row);
      else index.set(date, [row]);
    }
    return index;
  }, [data.work]);
  const jobsForDay = (day: number) => jobsByDate.get([year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-")) || [];
  const selectedDayJobs = jobsByDate.get(selectedDay) || [];

  return (
    <div className="app-shell">
      {mobileOpen ? <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} /> : null}
      <aside className={"sidebar " + (mobileOpen ? "sidebar-open" : "")}>
        <div className="sidebar-brand">
          <div className="sidebar-logo"><img src="/panel-pure-logo-v2.webp" alt="Panel Pure" /></div>
          <button className="icon-button sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="workspace-switcher"><div className="workspace-avatar">PP</div><div><b>Panel Pure</b><span>Hyderabad workspace</span></div><ChevronDown size={15} /></div>
        <nav className="side-nav">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.title}>
              <p className="nav-section-label">{group.title}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return <button key={item.key} className={"nav-item " + (active === item.key ? "nav-item-active" : "")} onClick={() => changeModule(item.key)}>
                  <Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>
                  {item.key === "work" && upcomingJobs.length > 0 ? <small>{upcomingJobs.length}</small> : null}
                </button>;
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className={"nav-item " + (active === "settings" ? "nav-item-active" : "")} onClick={() => changeModule("settings")}><Settings size={17} /><span>Settings</span></button>
          <div className="sidebar-user"><div className="user-avatar">R</div><div className="user-details"><b>Administrator</b><span>Panel Pure</span></div><button className="icon-button" aria-label="Sign out" onClick={logout}><LogOut size={16} /></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
            <div className="breadcrumb"><span>Panel Pure</span><ChevronRight size={14} /><b>{activeInfo.title}</b></div>
          </div>
          <div className="topbar-right">
            <div className={"save-indicator save-" + saveState}><span className="save-dot" />{saveState === "saving" ? "Saving changes" : saveState === "error" ? "Save issue" : "All changes saved"}{saveTime && saveState === "saved" ? <span className="save-time">· {saveTime}</span> : null}</div>
            <div className="topbar-date">{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}</div>
            <div className="topbar-avatar">PP</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><div className="eyebrow">{active === "overview" ? "PANEL PURE · BUSINESS OVERVIEW" : "PANEL PURE · WORKSPACE"}</div><h1>{activeInfo.title}</h1><p>{activeInfo.description}</p></div>
            <div className="heading-actions">
              {collection ? <button className="secondary-button" onClick={() => exportCSV(collection)}><Download size={16} /> Export</button> : null}
              {active === "work" ? <button className="primary-button" onClick={() => openAdd("work")}><Plus size={17} /> Schedule work</button> : null}
              {activeInfo.action && active !== "work" ? <button className="primary-button" onClick={() => active === "coldcalls" ? openAdd("leads") : collection && openAdd(collection)}><Plus size={17} /> {activeInfo.action}</button> : null}
            </div>
          </div>

          {active === "overview" ? (
            <Overview
              leads={activeLeads.length}
              clients={data.clients.length}
              jobs={upcomingJobs.length}
              completed={completedJobs.length}
              contracts={activeContracts.length}
              income={income}
              expenses={expenses}
              jobsList={upcomingJobs.slice(0, 5)}
              leadsList={data.leads.slice(0, 4)}
              onWork={() => changeModule("work")}
              onLeads={() => changeModule("leads")}
              onAddWork={() => openAdd("work")}
            />
          ) : null}

          {active === "coldcalls" ? <ColdCallPlanner leads={data.leads} view={callView} onView={setCallView} onAdd={() => openAdd("leads")} onEdit={(row) => openEdit("leads", row)} onImport={(rows) => updateData(current => ({ ...current, leads: [...rows, ...current.leads] }))} onDelete={(row) => deleteRow("leads", row.id)} /> : null}

          {active === "notes" ? <NotesPanel notes={data.notes} onSave={(note) => updateData((current) => ({ ...current, notes: [note, ...current.notes.filter((item) => item.id !== note.id)] }))} onDelete={(id) => updateData((current) => ({ ...current, notes: current.notes.filter((item) => item.id !== id) }))} /> : null}
          {active === "prospects" ? <SolarProspectFinder leads={data.leads} onImport={(rows) => updateData(current => ({ ...current, leads: [...current.leads, ...rows] }))} /> : null}

          {active === "work" ? (
            <section className="module-card work-card">
              <div className="work-tabs">
                <div className="segmented-tabs">
                  <button className={jobView === "upcoming" ? "tab-active" : ""} onClick={() => setJobView("upcoming")}>Upcoming <span>{upcomingJobs.length}</span></button>
                  <button className={jobView === "calendar" ? "tab-active" : ""} onClick={() => setJobView("calendar")}>Calendar</button>
                  <button className={jobView === "history" ? "tab-active" : ""} onClick={() => setJobView("history")}>Completed history <span>{completedJobs.length}</span></button>
                </div>
                <button className="secondary-button" onClick={() => openAdd("work")}><Plus size={16} /> New job</button>
              </div>
              {jobView === "calendar" ? (
                <div className="calendar-layout">
                  <div className="calendar-main">
                    <div className="calendar-heading"><div><h3>{monthName}</h3><p>Planned cleaning and site visits</p></div><div className="calendar-arrows"><button className="icon-button" onClick={() => setMonthOffset((n) => n - 1)}><ChevronLeft size={17} /></button><button className="icon-button" onClick={() => setMonthOffset((n) => n + 1)}><ChevronRight size={17} /></button></div></div>
                    <div className="calendar-grid">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
                      {calendarCells.map((day, index) => {
                        const dateKey = day ? [year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-") : "";
                        const count = day ? jobsForDay(day).length : 0;
                        return <button key={index} disabled={!day} onClick={() => day && setSelectedDay(dateKey)} className={"calendar-day " + (dateKey === selectedDay ? "calendar-day-selected" : "") + (dateKey === today() ? " calendar-day-today" : "")}>
                          <span>{day || ""}</span>{count ? <i>{count} job{count > 1 ? "s" : ""}</i> : null}
                        </button>;
                      })}
                    </div>
                  </div>
                  <div className="calendar-side"><span className="eyebrow">SELECTED DAY</span><h3>{shortDate(selectedDay)}</h3>{selectedDayJobs.length ? selectedDayJobs.map((row) => <JobMini key={row.id} row={row} onClick={() => openEdit("work", row)} />) : <EmptyState title="No jobs on this day" detail="Pick another date or schedule a new job." />}</div>
                </div>
              ) : (
                <div className="table-wrap">
                  <table><thead><tr>{displayFields.work.map((key) => <th key={key}>{labelFor[key] || key}</th>)}<th /></tr></thead>
                    <tbody>
                      {(jobView === "history" ? completedJobs : upcomingJobs).map((row) => <tr key={row.id} onClick={() => openEdit("work", row)} className="clickable-row">
                        {displayFields.work.map((key) => <td key={key}>{key === "status" ? <span className={statusClass(row[key])}>{String(row[key] || "Scheduled")}</span> : key === "date" ? shortDate(row[key]) : key === "panels" ? row[key] ? Number(row[key]).toLocaleString("en-IN") : "—" : key === "beforePhotos" || key === "afterPhotos" ? <PhotoProofLinks value={row[key]} /> : ["site", "address", "location"].includes(key) && row[key] ? <a className="site-map-link" href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(String(row.address || row.location || row.site || row[key]))} target="_blank" rel="noreferrer" onClick={(event) => event.stopPropagation()}>{String(row[key])} <MapPin size={12}/></a> : row[key] || "—"}</td>)}
                        <td><div className="row-actions"><button className="icon-button" aria-label="Edit scheduled work" title="Edit" onClick={(event) => { event.stopPropagation(); openEdit("work", row); }}><MoreHorizontal size={17} /></button><button className="delete-text-action" title="Delete scheduled work" onClick={(event) => { event.stopPropagation(); deleteRow("work", row.id); }}><X size={13}/> Delete</button></div></td>
                      </tr>)}
                    </tbody>
                  </table>
                  {(jobView === "history" ? completedJobs : upcomingJobs).length === 0 ? <EmptyState title={jobView === "history" ? "No completed work yet" : "No upcoming work"} detail="Schedule the next cleaning visit to keep your operations organised." action="Schedule work" onAction={() => openAdd("work")} /> : null}
                </div>
              )}
            </section>
          ) : null}

          {/* Quotation tracker uses the dashboard's built-in records table below.
              The former external quotation URL no longer exists and returned 404. */}

          {collection && active !== "work" ? (
            <section className="module-card">
              <div className="table-toolbar">
                <div className="table-count"><b>{filteredRows.length}</b> records <span>·</span> {activeInfo.title}</div>
                <div className="table-tools"><div className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records..." /></div><button className="icon-button filter-button" title="Clear search" onClick={() => setQuery("")}><Filter size={16} /></button></div>
              </div>
              <div className="table-wrap">
                <table><thead><tr>{displayFields[collection].map((key) => <th key={key}>{labelFor[key] || key}</th>)}<th>Actions</th></tr></thead>
                  <tbody>
                    {filteredRows.map((row) => <tr key={row.id}>
                      {displayFields[collection].map((key) => <td key={key}>{key === "status" || key === "priority" ? <span className={statusClass(row[key])}>{String(row[key] || "—")}</span> : ["date", "due", "start", "end", "nextFollowup", "followup"].includes(key) ? shortDate(row[key]) : ["amount", "value", "cost"].includes(key) && row[key] !== undefined ? money(row[key]) : row[key] === undefined || row[key] === "" ? "—" : String(row[key])}</td>)}
                      <td><div className="row-actions"><button className="icon-button" aria-label="Edit record" onClick={() => openEdit(collection, row)}><MoreHorizontal size={17} /></button><button className="delete-text-action" aria-label="Delete record" title="Delete record" onClick={() => deleteRow(collection, row.id)}><X size={13}/> Delete</button></div></td>
                    </tr>)}
                  </tbody>
                </table>
                {filteredRows.length === 0 ? <EmptyState title={query ? "No matching records" : "Nothing here yet"} detail={query ? "Try a different search term." : "Add your first record to start keeping this workspace up to date."} action={activeInfo.action} onAction={() => collection && openAdd(collection)} /> : null}
              </div>
              <div className="table-footer"><span>Showing {filteredRows.length} of {activeRows.length} records</span><span>Data is saved automatically</span></div>
            </section>
          ) : null}

          {active === "links" ? (
            <section className="module-card links-grid">
              <a className="export-row" href="https://panel-pure.vercel.app" target="_blank" rel="noreferrer">
                <div className="export-icon"><ExternalLink size={18} /></div>
                <div className="export-label"><b>Panel Pure Website</b><span>Open our official website</span><small>https://panel-pure.vercel.app</small></div>
                <span className="text-button">Open website <ArrowUpRight size={15} /></span>
              </a>
              <a className="export-row" href="https://panel-pure.vercel.app/staff/quotation/l293wu3IMsxurxltTE3a4SWE1N2JIEz4" target="_blank" rel="noreferrer">
                <div className="export-icon"><FileText size={18} /></div>
                <div className="export-label"><b>Quotation Tracker</b><span>Open the Panel Pure quotation portal</span><small>panel-pure.vercel.app/staff/quotation/…</small></div>
                <span className="text-button">Open quotations <ArrowUpRight size={15} /></span>
              </a>
            </section>
          ) : null}

          {active === "finance" ? <WageSummary rows={data.finance} /> : null}

          {active === "reports" ? (
            <Reports data={data} onExport={exportCSV} />
          ) : null}

          {active === "settings" ? (
            <SettingsPanel data={data} onSave={(settings) => updateData((current) => ({ ...current, settings }))} />
          ) : null}
        </div>
        <footer className="app-footer"><span>© {new Date().getFullYear()} Panel Pure · Solar care & maintenance</span><span><ShieldCheck size={13} /> Secure operations workspace</span></footer>
      </main>
      <MobileBottomNav active={active} onNavigate={changeModule} onMore={() => setMobileOpen(true)} />
      {modal ? <RecordModal collection={modal.collection} row={modal.row} onClose={() => setModal(null)} onSave={saveRow} /> : null}
    </div>
  );
}



type ImportedProspect = { name: string; site: string; contactPerson: string; designation: string; phone: string; email: string; capacity: string; notes: string };
type ProspectField = keyof ImportedProspect;
function parseProspectText(raw: string): ImportedProspect[] {
  const clean = raw.replace(/^\uFEFF/, "").trim();
  if (!clean) return [];
  const empty = (): ImportedProspect => ({ name: "", site: "", contactPerson: "", designation: "", phone: "", email: "", capacity: "", notes: "" });
  const normalize = (value: string) => value.toLowerCase().replace(/[_-]+/g, " ").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
  const aliases: Record<string, ProspectField> = {
    company: "name", "company name": "name", client: "name", "client name": "name", business: "name", name: "name", prospect: "name", organisation: "name", organization: "name",
    location: "site", site: "site", address: "site", area: "site", city: "site", "site location": "site", "company location": "site", "plant location": "site",
    contact: "contactPerson", "contact person": "contactPerson", person: "contactPerson", "contact name": "contactPerson", "person name": "contactPerson", "point of contact": "contactPerson", poc: "contactPerson",
    designation: "designation", role: "designation", title: "designation", department: "designation", "job title": "designation",
    phone: "phone", mobile: "phone", "contact number": "phone", "phone number": "phone", number: "phone", tel: "phone", telephone: "phone", whatsapp: "phone",
    email: "email", "e mail": "email", mail: "email",
    capacity: "capacity", "solar capacity": "capacity", "plant capacity": "capacity", "system size": "capacity", "installed capacity": "capacity", kw: "capacity", mw: "capacity",
    notes: "notes", remarks: "notes", details: "notes", requirement: "notes"
  };
  const splitDelimited = (line: string, delimiter: string) => {
    const cells: string[] = []; let cell = ""; let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"' && quoted) { cell += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === delimiter && !quoted) { cells.push(cell.trim()); cell = ""; }
      else cell += ch;
    }
    cells.push(cell.trim());
    return cells.map(value => value.replace(/^"|"$/g, "").trim());
  };
  const lines = clean.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const firstDelimiter = lines[0].includes("\t") ? "\t" : lines[0].includes("|") ? "|" : lines[0].includes(",") ? "," : "";
  if (firstDelimiter) {
    const headers = splitDelimited(lines[0], firstDelimiter).map(value => aliases[normalize(value)]);
    if (headers.some(Boolean)) {
      return lines.slice(1).map(line => {
        const values = splitDelimited(line, firstDelimiter); const row = empty();
        headers.forEach((key, index) => { if (key && values[index]) row[key] = values[index]; });
        return row;
      }).filter(row => row.name);
    }
    if (lines.every(line => line.includes(firstDelimiter))) {
      return lines.map(line => {
        const values = splitDelimited(line, firstDelimiter); const row = empty();
        row.name = values[0] || ""; row.site = values[1] || ""; row.contactPerson = values[2] || "";
        row.phone = values[3] || ""; row.email = values[4] || ""; row.capacity = values[5] || "";
        return row;
      }).filter(row => row.name);
    }
  }
  const blocks = clean.split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);
  const records: ImportedProspect[] = [];
  for (const block of blocks) {
    const row = empty(); const extra: string[] = [];
    for (const line of block.split(/\r?\n/).map(value => value.trim()).filter(Boolean)) {
      const labelled = line.match(/^([^:：-]{2,35})\s*[:：-]\s*(.*)$/);
      if (labelled) {
        const key = aliases[normalize(labelled[1])];
        if (key && labelled[2].trim()) { row[key] = labelled[2].trim(); continue; }
      }
      const email = line.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (email && !row.email) row.email = email[0];
      const phone = line.match(/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/);
      if (phone && !row.phone) row.phone = phone[0].trim();
      const capacity = line.match(/\b\d+(?:\.\d+)?\s*(?:kW|kWp|MW|MWp)\b/i);
      if (capacity && !row.capacity) row.capacity = capacity[0];
      const location = line.match(/(?:located\s+(?:at|in)|location\s+is|based\s+in|site\s+at)\s+(.+)/i);
      if (location && !row.site) row.site = location[1].trim().replace(/[.;,]+$/, "");
      const designation = line.match(/\b(manager|director|owner|proprietor|supervisor|engineer|head|procurement|maintenance|admin(?:istrator)?)\b/i);
      if (designation && !row.designation) row.designation = line.trim();
      let remainder = line;
      if (email) remainder = remainder.replace(email[0], "");
      if (phone) remainder = remainder.replace(phone[0], "");
      if (capacity) remainder = remainder.replace(capacity[0], "");
      if (location) remainder = remainder.replace(location[0], "");
      remainder = remainder.replace(/^[\s,|–-]+|[\s,|–-]+$/g, "").trim();
      if (remainder && !labelled) extra.push(remainder);
    }
    if (!row.name && extra.length) row.name = extra.shift() || "";
    if (!row.site && extra.length) row.site = extra.shift() || "";
    if (!row.contactPerson && extra.length) {
      const possiblePerson = extra.findIndex(value => /\b(mr|mrs|ms|dr)\.?\s+[A-Z]/i.test(value) || /^[A-Z][a-z]+\s+[A-Z][a-z]+$/.test(value));
      if (possiblePerson >= 0) row.contactPerson = extra.splice(possiblePerson, 1)[0];
    }
    if (!row.notes && extra.length) row.notes = extra.join(" · ");
    if (row.name) records.push(row);
  }
  return records;
}
function normalizePhone(value: unknown) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return digits.length >= 10 ? digits.slice(-10) : digits;
}
function prospectDuplicate(row: ImportedProspect, leads: DataRow[]) {
  const name = row.name.trim().toLowerCase();
  const phone = normalizePhone(row.phone);
  const email = row.email.trim().toLowerCase();
  return leads.some(existing =>
    (name && String(existing.name || "").trim().toLowerCase() === name) ||
    (phone && normalizePhone(existing.phone) === phone) ||
    (email && String(existing.email || "").trim().toLowerCase() === email)
  );
}
function ColdCallPlanner({ leads, view, onView, onAdd, onEdit, onImport, onDelete }: { leads: DataRow[]; view: "today" | "upcoming" | "overdue" | "all"; onView: (view: "today" | "upcoming" | "overdue" | "all") => void; onAdd: () => void; onEdit: (row: DataRow) => void; onImport: (rows: DataRow[]) => void; onDelete: (row: DataRow) => void }) {
  const [draftText, setDraftText] = useState("");
  const [preview, setPreview] = useState<ImportedProspect[]>([]);
  const [fileName, setFileName] = useState("");
  const [chatMessage, setChatMessage] = useState("Paste rough company notes or upload a file. I’ll extract the details and let you review them before saving.");
  const prepareImport = (value: string) => {
    const parsed = parseProspectText(value);
    setDraftText(value); setPreview(parsed);
    setChatMessage(parsed.length ? parsed.length + " prospect(s) detected. Review and correct the fields below." : "I couldn't identify a company name yet. Try adding a company name or a Company: label.");
  };
  const updatePreview = (index: number, key: ProspectField, value: string) => setPreview(current => current.map((row, i) => i === index ? { ...row, [key]: value } : row));
  const importProspects = () => {
    const seenNames = new Set<string>(); const seenPhones = new Set<string>(); const seenEmails = new Set<string>();
    const fresh = preview.filter(row => {
      const name = row.name.trim().toLowerCase(); const phone = normalizePhone(row.phone); const email = row.email.trim().toLowerCase();
      const duplicate = prospectDuplicate(row, leads) || (name && seenNames.has(name)) || (phone && seenPhones.has(phone)) || (email && seenEmails.has(email));
      if (!duplicate) { if (name) seenNames.add(name); if (phone) seenPhones.add(phone); if (email) seenEmails.add(email); }
      return !duplicate && Boolean(name);
    });
    onImport(fresh.map(row => ({
      ...row, capacity: row.capacity ? Number(row.capacity.match(/[\d.]+/)?.[0] || 0) * (/mw/i.test(row.capacity) ? 1000 : 1) : "",
      id: makeId(), source: "Cold Call Inbox", status: "New", callOutcome: "Not called yet"
    })) as DataRow[]);
    const skipped = preview.length - fresh.length;
    setChatMessage(fresh.length + " prospect(s) added. " + skipped + " duplicate or incomplete record(s) skipped.");
    setDraftText(""); setPreview([]); setFileName("");
  };
  const todayKey = today();
  const scheduled = leads.filter(row => String(row.callDate || row.nextFollowup || "").trim());
  const todayCalls = scheduled.filter(row => String(row.callDate || row.nextFollowup) === todayKey);
  const upcoming = scheduled.filter(row => String(row.callDate || row.nextFollowup) > todayKey);
  const overdue = scheduled.filter(row => String(row.callDate || row.nextFollowup) < todayKey && !["Won", "Lost"].includes(String(row.status || "")));
  const visible = (view === "today" ? todayCalls : view === "upcoming" ? upcoming : view === "overdue" ? overdue : leads).slice().sort((a,b) => String(a.callDate || a.nextFollowup || "9999").localeCompare(String(b.callDate || b.nextFollowup || "9999")));
  const tabs = [{key:"today" as const,label:"Today",count:todayCalls.length},{key:"upcoming" as const,label:"Upcoming",count:upcoming.length},{key:"overdue" as const,label:"Overdue",count:overdue.length},{key:"all" as const,label:"All prospects",count:leads.length}];
  const previewFields: { key: ProspectField; label: string }[] = [
    {key:"name",label:"Company"},{key:"site",label:"Location"},{key:"contactPerson",label:"Contact person"},{key:"designation",label:"Designation"},
    {key:"phone",label:"Phone"},{key:"email",label:"Email"},{key:"capacity",label:"Solar capacity"},{key:"notes",label:"Notes"}
  ];
  return <div className="cold-call-page">
    <section className="module-card prospect-inbox">
      <div className="inbox-heading"><div className="inbox-avatar"><Building2 size={18}/></div><div><b>Prospect Inbox</b><span>Paste rough notes or upload a company list</span></div><span className="inbox-live">RULE-BASED ASSISTANT</span></div>
      <div className="inbox-chat"><div className="inbox-bubble"><span>Panel Pure Assistant</span>{chatMessage}</div></div>
      <label className="inbox-label">Company information</label>
      <textarea className="inbox-textarea" value={draftText} onChange={event => setDraftText(event.target.value)} placeholder={"Innomet Works\nLocation: Jeedimetla, Hyderabad\nContact: Suresh Reddy\nDesignation: Maintenance Manager\nPhone: 9876543210\nCapacity: 100 kW"} rows={5}/>
      <div className="inbox-controls"><label className="inbox-upload"><input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" onChange={async event => { const file=event.target.files?.[0]; if(file){setFileName(file.name);prepareImport(await file.text());} event.currentTarget.value=""; }}/><Plus size={15}/> Upload CSV / TXT</label><span>{fileName || "CSV, TSV or TXT"}</span><button className="secondary-button" onClick={() => prepareImport(draftText)} disabled={!draftText.trim()}>Extract details</button></div>
      {preview.length ? <div className="inbox-preview">
        <div className="inbox-preview-head"><b>Review extracted details</b><span>{preview.length} records · edit anything before saving</span></div>
        <div className="inbox-preview-edit-list">{preview.map((row,index) => {
          const duplicate = prospectDuplicate(row, leads);
          const issues = [!row.site && "Location missing", !row.phone && !row.email && "No phone or email", row.phone && normalizePhone(row.phone).length !== 10 && "Check phone number", row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) && "Check email"].filter(Boolean) as string[];
          return <div className="inbox-preview-record" key={index}>
            <div className="inbox-preview-record-heading"><b>{row.name || "Unnamed company"}</b><span className={duplicate ? "inbox-duplicate" : issues.length ? "inbox-warning" : "inbox-valid"}>{duplicate ? "Possible duplicate" : issues.length ? issues.join(" · ") : "Looks good"}</span></div>
            <div className="inbox-preview-fields">{previewFields.map(field => <label key={field.key}><span>{field.label}</span><input value={row[field.key]} onChange={event => updatePreview(index,field.key,event.target.value)} /></label>)}</div>
          </div>;
        })}</div>
        <button className="primary-button" onClick={importProspects}><Check size={16}/> Add reviewed prospects</button>
      </div> : null}
    </section>
    <section className="module-card cold-call-workspace">
    <div className="cold-call-summary">
      <div><span>CALLS DUE TODAY</span><b>{todayCalls.length}</b><small>Scheduled calls for {shortDate(todayKey)}</small></div>
      <div><span>UPCOMING</span><b>{upcoming.length}</b><small>Future call reminders</small></div>
      <div><span>OVERDUE</span><b>{overdue.length}</b><small>Calls needing attention</small></div>
    </div>
    <div className="cold-call-toolbar"><div className="segmented-tabs">{tabs.map(tab => <button key={tab.key} className={view===tab.key?"tab-active":""} onClick={()=>onView(tab.key)}>{tab.label} <span>{tab.count}</span></button>)}</div><button className="primary-button" onClick={onAdd}><Plus size={16}/> Save prospect</button></div>
    <div className="cold-call-list">{visible.map(row => <article className="cold-call-row" key={row.id} onClick={()=>onEdit(row)}>
      <div className="cold-call-company"><b>{row.name || "Unnamed company"}</b><span>{[row.contactPerson,row.designation].filter(Boolean).join(" · ") || "Contact person not added"}</span><small>{[row.site,row.capacity ? row.capacity+" kW" : ""].filter(Boolean).join(" · ")}</small></div>
      <div className="cold-call-date"><b>{shortDate(row.callDate || row.nextFollowup)}</b><span>{row.callTime || "Time not set"}</span></div>
      <div className="cold-call-outcome"><span className={statusClass(row.callOutcome || row.status)}>{row.callOutcome || row.status || "New"}</span><small>{row.status || "New lead"}</small></div>
      <div className="cold-call-actions">{row.phone ? <a href={"tel:"+String(row.phone)} onClick={e=>e.stopPropagation()}><Phone size={15}/> Call</a> : <span>No phone</span>}<button onClick={e=>{e.stopPropagation();onEdit(row)}}>Update</button><button className="delete-cold-call" title="Delete prospect" onClick={e=>{e.stopPropagation();onDelete(row)}}><X size={13}/> Delete</button></div>
    </article>)}
    {!visible.length ? <EmptyState title={view==="today"?"No calls scheduled for today":view==="upcoming"?"No upcoming calls":view==="overdue"?"No overdue calls":"No prospects saved yet"} detail="Save company and contact details, then set a call date and time to build your calling plan." action="Save prospect" onAction={onAdd}/> : null}</div>
    <p className="cold-call-tip">After each call, update the outcome and set the next follow-up date. Your call plan stays with the company record.</p>
    </section>
  </div>;
}

function WageSummary({ rows }: { rows: DataRow[] }) {
  const wageRows = rows.filter((row) => row.category === "Employee wage");
  const paid = wageRows.filter((row) => row.status === "Paid").reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const pending = wageRows.filter((row) => row.status !== "Paid").reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const people = new Set(wageRows.map((row) => String(row.employee || "").trim()).filter(Boolean)).size;
  return <section className="wage-summary-grid">
    <div className="wage-summary-card"><span>Wages paid</span><b>{money(paid)}</b><small>Recorded as paid</small></div>
    <div className="wage-summary-card"><span>Wages pending</span><b>{money(pending)}</b><small>Pending / part paid / overdue</small></div>
    <div className="wage-summary-card"><span>Employees tracked</span><b>{people}</b><small>{wageRows.length} wage entries</small></div>
    <div className="wage-summary-note"><b>Employee wage records</b><p>Choose “Employee wage”, enter the exact employee name from Settings, amount, payment date and status. Paid wage entries appear in that employee’s portal.</p></div>
  </section>;
}

function Overview({
  leads, clients, jobs, completed, contracts, income, expenses, jobsList, leadsList,
  onWork, onLeads, onAddWork
}: {
  leads: number; clients: number; jobs: number; completed: number; contracts: number; income: number; expenses: number;
  jobsList: DataRow[]; leadsList: DataRow[];
  onWork: () => void; onLeads: () => void; onAddWork: () => void;
}) {
  const metrics = [
    { label: "Active leads", value: leads, note: "Open opportunities", icon: TrendingUp, tone: "metric-green", trend: "leads" },
    { label: "Total clients", value: clients, note: "Customer records", icon: Users, tone: "metric-blue", trend: "clients" },
    { label: "Upcoming jobs", value: jobs, note: "Scheduled field work", icon: CalendarDays, tone: "metric-gold", trend: "work" },
    { label: "Completed jobs", value: completed, note: "Recorded cleanings", icon: CheckCircle2, tone: "metric-purple", trend: "completed" }
  ];
  return (
    <div className="overview-content">
      <div className="welcome-strip"><div><span className="eyebrow">YOUR BUSINESS, AT A GLANCE</span><h2>Good work starts with a clear plan.</h2><p>Keep your sites, people and service commitments moving forward.</p></div><button className="welcome-action" onClick={onAddWork}><Plus size={17} /> Plan a cleaning visit</button><div className="welcome-decoration"><SunMedium size={110} strokeWidth={0.7} /></div></div>
      <div className="metrics-grid">{metrics.map((metric) => { const Icon = metric.icon; return <div className="metric-card" key={metric.label}><div className="metric-top"><span>{metric.label}</span><div className={"metric-icon " + metric.tone}><Icon size={18} /></div></div><div className="metric-value">{metric.value}</div><div className="metric-note">{metric.note}</div></div>; })}</div>
      <div className="overview-grid">
        <section className="module-card overview-jobs">
          <div className="card-heading"><div><h3>Upcoming work</h3><p>Next scheduled site visits</p></div><button className="text-button" onClick={onWork}>View schedule <ArrowRight size={15} /></button></div>
          {jobsList.length ? <div className="job-list">{jobsList.map((row) => <JobMini key={row.id} row={row} />)}</div> : <EmptyState title="Your schedule is clear" detail="Add upcoming site visits and cleaning jobs here." action="Schedule work" onAction={onAddWork} />}
        </section>
        <section className="module-card overview-leads">
          <div className="card-heading"><div><h3>Recent leads</h3><p>Latest opportunities added</p></div><button className="text-button" onClick={onLeads}>View leads <ArrowRight size={15} /></button></div>
          {leadsList.length ? <div className="lead-list">{leadsList.map((row) => <div className="lead-item" key={row.id}><div className="lead-avatar">{String(row.name || "L").slice(0,1).toUpperCase()}</div><div className="lead-info"><b>{row.name || "Unnamed lead"}</b><span>{row.site || row.phone || "No site details"}</span></div><span className={statusClass(row.status)}>{row.status || "New"}</span></div>)}</div> : <EmptyState title="No leads added" detail="Keep track of interested businesses and follow-ups." action="Add lead" onAction={onLeads} />}
        </section>
      </div>
      <div className="bottom-metrics">
        <div className="bottom-metric"><div className="bottom-metric-icon"><BriefcaseBusiness size={18} /></div><div><span>Active contracts</span><b>{contracts}</b></div></div>
        <div className="bottom-metric"><div className="bottom-metric-icon bottom-income"><ArrowUpRight size={18} /></div><div><span>Collected income</span><b>{money(income)}</b></div></div>
        <div className="bottom-metric"><div className="bottom-metric-icon bottom-expense"><ArrowDownRight size={18} /></div><div><span>Paid expenses</span><b>{money(expenses)}</b></div></div>
      </div>
      <div className="overview-footnote"><CircleHelp size={15} /> KPIs reflect records entered in this dashboard. No sample business figures are included.</div>
    </div>
  );
}

function JobMini({ row, onClick }: { row: DataRow; onClick?: () => void }) {
  return <button type="button" className="job-mini" onClick={onClick}>
    <div className="job-date-block"><b>{row.date ? new Date(String(row.date) + "T00:00:00").getDate() : "—"}</b><span>{row.date ? new Date(String(row.date) + "T00:00:00").toLocaleDateString("en-IN", { month: "short" }) : "DATE"}</span></div>
    <div className="job-mini-info"><b>{row.client || "Client not set"}</b><span><MapPin size={12} /> {row.site || "Site to be confirmed"} {row.time ? "· " + row.time : ""}</span><small>{row.assigned || "Team not assigned"}</small></div>
    <span className={statusClass(row.status)}>{row.status || "Scheduled"}</span>
  </button>;
}

function EmptyState({ title, detail, action, onAction }: { title: string; detail: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><div className="empty-icon"><FolderKanban size={22} /></div><b>{title}</b><p>{detail}</p>{action && onAction ? <button className="text-button" onClick={onAction}>{action} <ArrowRight size={14} /></button> : null}</div>;
}

function RecordModal({ collection, row, onClose, onSave }: { collection: CollectionKey; row?: DataRow; onClose: () => void; onSave: (row: DataRow) => void }) {
  const config = fields[collection];
  const [draft, setDraft] = useState<Record<string, string | number>>(() => {
    const initial: Record<string, string | number> = {};
    config.forEach((field) => { initial[field.key] = row?.[field.key] ?? (field.key === "date" || field.key === "due" || field.key === "start" || field.key === "nextFollowup" || field.key === "callDate" ? today() : field.key === "status" ? (field.options?.[0] || "") : ""); });
    return initial;
  });
  const [saving, setSaving] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    onSave({ ...(row || {}), ...draft, id: row?.id || makeId() } as DataRow);
  }

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div className="record-modal">
      <div className="modal-heading"><div><span className="eyebrow">{row ? "UPDATE RECORD" : "NEW RECORD"}</span><h2>{row ? "Edit " + moduleInfo[collection === "work" ? "work" : collection].title.toLowerCase().replace(/s$/, "") : moduleInfo[collection === "work" ? "work" : collection].action}</h2></div><button className="icon-button" onClick={onClose}><X size={19} /></button></div>
      <form onSubmit={submit}>
        <div className="form-grid">
          {config.map((field) => <div className={"form-field " + (field.type === "textarea" ? "form-field-full" : "")} key={field.key}>
            <label htmlFor={"field-" + field.key}>{field.label}{field.required ? " *" : ""}</label>
            {field.type === "textarea" ? <textarea id={"field-" + field.key} value={String(draft[field.key] ?? "")} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder || ""} rows={3} /> :
              field.type === "select" ? <select id={"field-" + field.key} value={String(draft[field.key] ?? "")} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}>{(field.options || []).map((option) => <option key={option}>{option}</option>)}</select> :
              <input id={"field-" + field.key} type={field.type || "text"} required={field.required} value={String(draft[field.key] ?? "")} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: field.type === "number" ? event.target.value === "" ? "" : Number(event.target.value) : event.target.value }))} placeholder={field.placeholder || ""} />}
          </div>)}
        </div>
        <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{row ? "Save changes" : "Create record"} <ArrowRight size={16} /></button></div>
      </form>
    </div>
  </div>;
}

function SettingsPanel({ data, onSave }: { data: AppData; onSave: (settings: AppData["settings"]) => void }) {
  const [form, setForm] = useState(data.settings);
  const [teamText, setTeamText] = useState(data.settings.teamMembers.join(", "));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({ ...form, teamMembers: teamText.split(",").map((name) => name.trim()).filter(Boolean) });
  }
  return <div className="settings-layout">
    <div className="settings-main module-card"><div className="card-heading"><div><h3>Company profile</h3><p>Business information used across your workspace.</p></div><div className="settings-heading-icon"><Building2 size={19} /></div></div>
      <form onSubmit={submit} className="settings-form">
        <div className="form-field"><label>Company name</label><input value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })} /></div>
        <div className="form-field"><label>Service area</label><input value={form.serviceArea} onChange={(event) => setForm({ ...form, serviceArea: event.target.value })} /></div>
        <div className="form-field"><label>Phone number</label><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></div>
        <div className="form-field"><label>Business email</label><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
        <div className="form-field form-field-full"><label>Field team members</label><input value={teamText} onChange={(event) => setTeamText(event.target.value)} placeholder="Worker 1, Worker 2, ..." /><small className="field-help">Separate team member names with commas. These names can be selected when scheduling work.</small></div>
        <div className="settings-save"><button className="primary-button" type="submit"><Check size={16} /> Save settings</button></div>
      </form>
    </div>
    <aside className="settings-aside"><div className="module-card settings-info"><div className="settings-heading-icon"><ShieldCheck size={20} /></div><h3>Workspace security</h3><p>Dashboard records are saved to private Vercel Blob storage. Access is protected by an administrator session.</p><div className="security-line"><span className="security-dot" /> Private storage configured</div><div className="security-line"><span className="security-dot" /> Protected sign-in</div></div><div className="module-card settings-info"><div className="settings-heading-icon"><SunMedium size={20} /></div><h3>Brand identity</h3><p>The official Panel Pure logo is installed across the dashboard and sign-in screen.</p><span className="placeholder-note">OFFICIAL LOGO INSTALLED</span></div></aside>
  </div>;
}

function Reports({ data, onExport }: { data: AppData; onExport: (key: CollectionKey) => void }) {
  const collections: { key: CollectionKey; title: string; detail: string }[] = [
    { key: "leads", title: "Leads", detail: "Prospects and sales pipeline" },
    { key: "clients", title: "Clients", detail: "Customers and solar sites" },
    { key: "work", title: "Work scheduled", detail: "Planned and completed jobs" },
    { key: "inspections", title: "Inspections", detail: "Site surveys and findings" },
    { key: "quotations", title: "Quotation tracker", detail: "Quotation follow-up records" },
    { key: "contracts", title: "Contracts", detail: "Service agreements" },
    { key: "operations", title: "Operations", detail: "Field activity records" },
    { key: "finance", title: "Finance", detail: "Income and expense entries" },
    { key: "tasks", title: "Tasks", detail: "Internal action register" }
  ];
  return <div className="reports-layout"><div className="reports-summary-grid">
    <div className="metric-card"><div className="metric-top"><span>Leads recorded</span><div className="metric-icon metric-green"><TrendingUp size={18} /></div></div><div className="metric-value">{data.leads.length}</div><div className="metric-note">All lead records</div></div>
    <div className="metric-card"><div className="metric-top"><span>Work visits</span><div className="metric-icon metric-gold"><CalendarDays size={18} /></div></div><div className="metric-value">{data.work.length}</div><div className="metric-note">All scheduled jobs</div></div>
    <div className="metric-card"><div className="metric-top"><span>Client records</span><div className="metric-icon metric-blue"><Users size={18} /></div></div><div className="metric-value">{data.clients.length}</div><div className="metric-note">All customer records</div></div>
    <div className="metric-card"><div className="metric-top"><span>Finance entries</span><div className="metric-icon metric-purple"><Wallet size={18} /></div></div><div className="metric-value">{data.finance.length}</div><div className="metric-note">All finance entries</div></div>
  </div><section className="module-card export-card"><div className="card-heading"><div><h3>Export business data</h3><p>Download your records as CSV files for analysis or backup.</p></div><Download size={20} /></div><div className="export-list">{collections.map((item) => <div className="export-row" key={item.key}><div className="export-icon"><FileText size={17} /></div><div className="export-label"><b>{item.title}</b><span>{item.detail}</span></div><span className="export-count">{data[item.key].length} records</span><button className="secondary-button" onClick={() => onExport(item.key)}><Download size={15} /> CSV</button></div>)}</div></section></div>;
}


function NotesPanel({ notes, onSave, onDelete }: { notes: DataRow[]; onSave: (note: DataRow) => void; onDelete: (id: string) => void }) {
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<{ id: string; text: string; createdAt: string } | null>(null);
  const filtered = notes.filter((note) => [note.title, note.content].some((value) => String(value || "").toLowerCase().includes(search.trim().toLowerCase())));
  function startNew() { setDraft({ id: "", text: "", createdAt: new Date().toISOString() }); }
  function edit(note: DataRow) {
    const title = String(note.title || "");
    const content = String(note.content || "");
    setDraft({ id: note.id, text: content && content !== title ? title + "\n" + content : title || content, createdAt: String(note.createdAt || new Date().toISOString()) });
  }
  function updateText(text: string) {
    if (!draft) return;
    const id = draft.id || makeId();
    const nextDraft = { ...draft, id, text };
    setDraft(nextDraft);
    if (!text.trim()) {
      if (draft.id) onDelete(draft.id);
      return;
    }
    const lines = text.split("\n");
    const title = lines[0].trim().slice(0, 120) || "New note";
    const content = lines.slice(1).join("\n").trim();
    onSave({ id, title, content, createdAt: draft.createdAt, updatedAt: new Date().toISOString() });
  }
  return <div className="notes-page">
    {draft ? <section className="note-writing-view">
      <div className="note-writing-toolbar">
        <button type="button" className="note-back-button" onClick={() => setDraft(null)}><ChevronLeft size={19}/> Notes</button>
        <span>Saved automatically</span>
        {draft.id ? <button type="button" className="note-delete-button" aria-label="Delete note" onClick={() => { if (window.confirm("Delete this note?")) { onDelete(draft.id); setDraft(null); } }}><X size={17}/></button> : <span className="note-toolbar-spacer"/>}
      </div>
      <textarea className="note-quick-editor" autoFocus value={draft.text} onChange={(event) => updateText(event.target.value)} placeholder="Start writing..." />
    </section> : <>
      <div className="notes-toolbar">
        <div className="notes-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes"/></div>
        <button className="primary-button" onClick={startNew}><Plus size={16}/> New note</button>
      </div>
      {filtered.length ? <div className="notes-list">{filtered.map((note) => <button type="button" className="note-list-row" key={note.id} onClick={() => edit(note)}>
        <span className="note-list-copy"><b>{String(note.title || "New note")}</b><span>{String(note.content || note.title || "").replace(/\s+/g, " ").slice(0, 120)}</span></span>
        <span className="note-list-date">{shortDate(note.updatedAt || note.createdAt)}</span>
        <ChevronRight size={16}/>
      </button>)}</div> : <div className="module-card notes-empty"><div className="empty-icon"><StickyNote size={22}/></div><b>{search ? "No notes found" : "No Notes"}</b><p>{search ? "Try another search." : "Tap New note and start writing."}</p></div>}
    </>}
  </div>;
}


type RooftopResult = {
  business: { name?: string; address?: string; phone?: string; website?: string; location?: { latitude: number; longitude: number }; placeId?: string };
  solar: { status: string; captureDate?: string; imageryDate?: string; imageryQuality?: string; arrayCount?: number; roofAreaM2?: number; maxPotentialPanels?: number; buildingName?: string };
  warnings: string[];
};
function RooftopIntelligence({ leads, clients, onApply }: { leads: DataRow[]; clients: DataRow[]; onApply: (collection: "leads" | "clients", id: string, updates: Record<string, string | number>) => void }) {
  const records: (DataRow & { _collection: "leads" | "clients" })[] = [...leads.map(row => ({ ...row, _collection: "leads" as const })), ...clients.map(row => ({ ...row, _collection: "clients" as const }))];
  const [selected, setSelected] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RooftopResult | null>(null);
  const [applied, setApplied] = useState(false);
  const [confirmedMatch, setConfirmedMatch] = useState(false);
  const selectedRecord = records.find(row => row._collection + ":" + row.id === selected);
  function chooseRecord(value: string) {
    setSelected(value); setResult(null); setApplied(false); setConfirmedMatch(false); setError("");
    const row = records.find(item => item._collection + ":" + item.id === value);
    if (row) { setCompany(String(row.name || "")); setAddress(String(row.site || row.address || "")); }
  }
  async function inspect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setResult(null); setApplied(false); setConfirmedMatch(false);
    try {
      const response = await fetch("/api/rooftop-intelligence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company, address }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to inspect this location.");
      setResult(body);
    } catch (err) { setError(err instanceof Error ? err.message : "Inspection failed."); }
    finally { setBusy(false); }
  }
  const crm = selectedRecord;
  const comparisons = result && crm ? [
    { label: "Company name", current: String(crm.name || ""), found: String(result.business.name || "") },
    { label: "Location", current: String(crm.site || crm.address || ""), found: String(result.business.address || "") },
    { label: "Phone", current: String(crm.phone || ""), found: String(result.business.phone || "") },
    { label: "Website", current: String(crm.website || ""), found: String(result.business.website || "") }
  ] : [];
  function applyCorrections() {
    if (!crm || !result) return;
    const updates: Record<string, string | number> = {};
    if (result.business.name) updates.name = result.business.name;
    if (result.business.phone) updates.phone = result.business.phone;
    if (result.business.website) updates.website = result.business.website;
    if (result.business.address) updates[crm._collection === "clients" ? "address" : "site"] = result.business.address;
    onApply(crm._collection, crm.id, updates); setApplied(true);
  }
  return <div className="rooftop-page">
    <section className="module-card rooftop-search-card">
      <div className="rooftop-intro"><div className="rooftop-icon"><MapPin size={21}/></div><div><h3>Research a rooftop</h3><p>Choose an existing CRM record or enter a business and site address.</p></div><span className="rooftop-powered">GOOGLE MAPS PLATFORM</span></div>
      <form onSubmit={inspect} className="rooftop-form">
        <div className="form-field form-field-full"><label>Match an existing lead or client (optional)</label><select value={selected} onChange={event => chooseRecord(event.target.value)}><option value="">Research a new business</option><optgroup label="Leads">{leads.map(row => <option key={"l"+row.id} value={"leads:"+row.id}>{row.name}</option>)}</optgroup><optgroup label="Clients">{clients.map(row => <option key={"c"+row.id} value={"clients:"+row.id}>{row.name}</option>)}</optgroup></select></div>
        <div className="form-field"><label>Business / company name</label><input value={company} onChange={event => setCompany(event.target.value)} required placeholder="e.g. Innomet Works"/></div>
        <div className="form-field"><label>Full site address</label><input value={address} onChange={event => setAddress(event.target.value)} required placeholder="Jeedimetla, Hyderabad, Telangana"/></div>
        <div className="rooftop-submit"><button className="primary-button" type="submit" disabled={busy}>{busy ? <><Activity size={16}/> Researching location…</> : <><Search size={16}/> Inspect rooftop</>}</button><span>Results depend on Google imagery coverage and data freshness.</span></div>
      </form>
      {error ? <div className="rooftop-error"><CircleHelp size={16}/>{error}</div> : null}
    </section>
    {result ? <div className="rooftop-results">
      <section className="module-card rooftop-result-card">
        <div className="rooftop-result-heading"><div><span className="eyebrow">ROOFTOP DETECTION</span><h3>{result.business.name || company}</h3><p>{result.business.address || address}</p></div><span className={"rooftop-status "+(result.solar.status === "DETECTION_STATUS_ARRAYS_DETECTED" ? "detected" : "unknown")}>{result.solar.status.replace(/_/g," ")}</span></div>
        {result.business.location ? <a className="rooftop-map-link" href={"https://www.google.com/maps/search/?api=1&query="+result.business.location.latitude+","+result.business.location.longitude} target="_blank" rel="noreferrer"><MapPin size={14}/> View matched location in Google Maps <ExternalLink size={13}/></a> : null}
        <div className="rooftop-metrics">
          <div><span>Detected solar arrays</span><b>{result.solar.arrayCount ?? "—"}</b></div>
          <div><span>Roof area</span><b>{result.solar.roofAreaM2 ? Math.round(result.solar.roofAreaM2).toLocaleString("en-IN")+" m²" : "—"}</b></div>
          <div><span>Max roof potential</span><b>{result.solar.maxPotentialPanels ? result.solar.maxPotentialPanels.toLocaleString("en-IN")+" panels" : "—"}</b></div>
          <div><span>Imagery quality</span><b>{result.solar.imageryQuality || "Unavailable"}</b></div>
        </div>
        <div className="rooftop-dates"><span>Array imagery: <b>{result.solar.captureDate || "Not supplied"}</b></span><span>Building imagery: <b>{result.solar.imageryDate || "Not supplied"}</b></span></div>
        {result.warnings.map((warning,index)=><p className="rooftop-warning" key={index}><CircleHelp size={14}/>{warning}</p>)}
      </section>
      <section className="module-card rooftop-result-card">
        <div className="card-heading"><div><h3>Business details and CRM comparison</h3><p>Google Places result compared with the selected Panel Pure record.</p></div><ShieldCheck size={20}/></div>
        {crm ? <>
          <div className="rooftop-compare">{comparisons.map(item=><div className="rooftop-compare-row" key={item.label}><b>{item.label}</b><span>{item.current || "Not in CRM"}</span><ArrowRight size={14}/><span>{item.found || "Not found"}</span></div>)}</div>
          <label className="rooftop-confirm"><input type="checkbox" checked={confirmedMatch} onChange={event=>setConfirmedMatch(event.target.checked)}/> I checked the map pin and confirm this is the client’s correct business location.</label>
          <button className="primary-button" onClick={applyCorrections} disabled={applied || !confirmedMatch || !comparisons.some(item=>item.found && item.found!==item.current)}>{applied ? <><Check size={16}/> CRM updated</> : <><Check size={16}/> Apply verified business details</>}</button>
          <p className="rooftop-footnote">Only details returned by Google are offered as corrections. Review the matched location before applying.</p>
        </> : <p className="rooftop-footnote">Select a lead or client above to compare and apply business details to its CRM record.</p>}
        {result.business.phone ? <p className="rooftop-contact"><Phone size={14}/>{result.business.phone}</p> : null}
        {result.business.website ? <p className="rooftop-contact"><ExternalLink size={14}/><a href={result.business.website} target="_blank" rel="noreferrer">{result.business.website}</a></p> : null}
      </section>
    </div> : null}
    <p className="rooftop-disclaimer">Rooftop detection is based on satellite imagery, not a live camera. A detected-array result confirms imagery-based detection, not current operating status, exact system capacity, panel count or cleaning condition. Always confirm during a site visit.</p>
  </div>;
}


type SolarProspect = { company: string; category: string; address: string; phone: string; email: string; website: string; contact: string; solarEvidence: string; confidence: number; reasons: string[]; sources: { title: string; url: string; snippet: string }[]; duplicate: boolean; selected: boolean };
function SolarProspectFinder({ leads, onImport }: { leads: DataRow[]; onImport: (rows: DataRow[]) => void }) {
  const [busy,setBusy]=useState(false), [error,setError]=useState(""), [results,setResults]=useState<SolarProspect[]>([]);
  const [categories,setCategories]=useState(["Factories","Warehouses","Petrol bunks","Commercial buildings","Hospitals","Hotels"]);
  const [status,setStatus]=useState("");
  const [query,setQuery]=useState("Hyderabad");
  const [imported,setImported]=useState(false);
  const duplicateKey=(name:string)=>name.toLowerCase().replace(/[^a-z0-9]/g,"");
  const existing=new Set(leads.map(row=>duplicateKey(String(row.name||""))));
  async function discover(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setResults([]);setImported(false);try{
    const response=await fetch("/api/prospect-finder",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({area:query,categories})});
    const body=await response.json();if(!response.ok)throw new Error(body.error||"Prospect search failed.");
    setResults((body.prospects||[]).map((p:SolarProspect)=>({...p,duplicate:existing.has(duplicateKey(p.company)),selected:!existing.has(duplicateKey(p.company))})));
    setStatus(body.status||"");
  }catch(err){setError(err instanceof Error?err.message:"Search failed.");}finally{setBusy(false);}}
  function toggle(index:number){setResults(old=>old.map((p,i)=>i===index?{...p,selected:!p.selected}:p));}
  function importSelected(){const rows=results.filter(p=>p.selected&&!p.duplicate).map(p=>({id:makeId(),name:p.company,site:p.address,phone:p.phone,email:p.email,contactPerson:p.contact,source:"AI Prospect Finder",status:"New",notes:"Solar evidence: "+p.solarEvidence+" | Confidence: "+p.confidence+"% | Sources: "+p.sources.map(x=>x.url).join(" ; ")}));if(rows.length){onImport(rows);setImported(true);setResults(old=>old.map(p=>({...p,selected:false})));}}
  return <div className="prospect-page">
    <section className="module-card prospect-search-card">
      <div className="prospect-top"><div><span className="eyebrow">PANEL PURE INTELLIGENCE</span><h3>Find businesses with rooftop solar</h3><p>Search public business listings, company websites, news and project announcements.</p></div><div className="prospect-symbol"><Search size={22}/></div></div>
      <form onSubmit={discover}>
        <div className="form-field"><label>Search area</label><input value={query} onChange={e=>setQuery(e.target.value)} required/></div>
        <div className="prospect-categories"><label>Business categories</label><div>{["Factories","Warehouses","Petrol bunks","Commercial buildings","Hospitals","Hotels"].map(c=><label className="prospect-chip" key={c}><input type="checkbox" checked={categories.includes(c)} onChange={e=>setCategories(old=>e.target.checked?[...old,c]:old.filter(x=>x!==c))}/>{c}</label>)}</div></div>
        <div className="prospect-actions"><button className="primary-button" type="submit" disabled={busy||!categories.length}>{busy?<><Activity size={16}/> Searching public sources…</>:<><Search size={16}/> Find solar prospects</>}</button><span>Qualification: confirmed or probable rooftop solar evidence</span></div>
      </form>
      {error?<p className="rooftop-error">{error}</p>:null}
      {status?<p className="prospect-status">{status}</p>:null}
    </section>
    {results.length>0?<section className="module-card prospect-results-card">
      <div className="prospect-results-heading"><div><h3>{results.length} prospects discovered</h3><p>Review evidence and select records to import. Existing CRM matches are flagged.</p></div><button className="primary-button" onClick={importSelected} disabled={!results.some(p=>p.selected&&!p.duplicate)||imported}>{imported?"Imported":"Import selected to Leads"}</button></div>
      <div className="prospect-list">{results.map((p,i)=><article className="prospect-record" key={p.company+i}>
        <div className="prospect-record-head"><label><input type="checkbox" checked={p.selected&&!p.duplicate} disabled={p.duplicate} onChange={()=>toggle(i)}/><span><b>{p.company}</b><small>{p.category} · {p.address||"Address not found"}</small></span></label><span className={"prospect-score "+(p.confidence>=75?"high":p.confidence>=45?"medium":"low")}>{p.confidence}% match</span></div>
        {p.duplicate?<p className="prospect-duplicate">Already exists in Panel Pure Leads — not importable.</p>:null}
        <div className="prospect-contact-grid"><span><b>Phone</b>{p.phone||"Not found"}</span><span><b>Email</b>{p.email||"Not found"}</span><span><b>Website</b>{p.website?<a href={p.website} target="_blank" rel="noreferrer">Open website</a>:"Not found"}</span><span><b>Contact</b>{p.contact||"Not publicly found"}</span></div>
        <p className="prospect-evidence"><b>Solar evidence:</b> {p.solarEvidence||"No direct solar evidence found; probable prospect based on business type only."}</p>
        {p.reasons.length?<p className="prospect-reasons">{p.reasons.join(" · ")}</p>:null}
        <div className="prospect-sources">{p.sources.map((src,j)=><a key={j} href={src.url} target="_blank" rel="noreferrer">{src.title||new URL(src.url).hostname} ↗</a>)}</div>
      </article>)}</div>
    </section>:null}
    <p className="rooftop-disclaimer">Public-source research is indicative, not proof of an active solar installation. Contact details are included only when found in returned public sources. Verify the business and solar evidence before outreach.</p>
  </div>;
}
