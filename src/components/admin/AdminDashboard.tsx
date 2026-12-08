"use client";

import { Fragment, useMemo, useState } from "react";
import {
  Users,
  MousePointerClick,
  FileText,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  CalendarClock,
  Download,
  LogOut,
  Search,
  Eye,
} from "lucide-react";

export type Lead = {
  id: string;
  created_at: string;
  full_name: string;
  business_name: string;
  whatsapp_number: string;
  sector: string | null;
  team_scale: string | null;
  branches: string | null;
  primary_challenge: string | null;
  urgency_timeline: string | null;
  seriousness_tier: string | null;
  is_qualified: boolean | null;
  status: string;
  follow_up_status: string;
  next_follow_up: string | null;
  notes: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
};

export type Stats = {
  range: string;
  visitors: number;
  ctaClicks: number;
  formStarts: number;
  leads: number;
  step2: number;
  qualified: number;
  payClicks: number;
  whatsappClicks: number;
  dueFollowUps: number;
  series: { day: string; visitors: number; leads: number }[];
  bySource: [string, number][];
  leadsBySource: [string, number][];
  bySector: [string, number][];
  byChallenge: [string, number][];
  byUrgency: [string, number][];
  byFollowUp: [string, number][];
};

const FOLLOW_UP_OPTIONS: { val: string; label: string }[] = [
  { val: "new", label: "New" },
  { val: "contacted", label: "Contacted" },
  { val: "audit_booked", label: "Audit booked" },
  { val: "paid", label: "Paid" },
  { val: "client", label: "Client" },
  { val: "not_interested", label: "Not interested" },
];

const FUNNEL_STATUS: Record<string, string> = {
  stage1_captured: "Step 1 only",
  qualified_stage3: "Qualified",
  starter_routed: "Starter",
  payment_initiated: "Clicked pay",
};

function pct(a: number, b: number) {
  if (!b) return "0%";
  return `${Math.round((a / b) * 100)}%`;
}

function waLink(num: string, name: string) {
  let digits = num.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  const msg = `Hi ${name.split(" ")[0]}, this is the OwnerSight team at Rarktech Ltd. Thanks for your interest in the Leakage Audit.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

function Breakdown({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <div className="admin-panel">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="admin-empty">No data yet</p>
      ) : (
        <ul className="admin-bars">
          {rows.map(([label, n]) => (
            <li key={label}>
              <div className="admin-bar-label">
                <span>{label}</span>
                <strong>{n}</strong>
              </div>
              <div className="admin-bar-track">
                <div className="admin-bar-fill" style={{ width: `${(n / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminDashboard({ stats, leads: initial }: { stats: Stats; leads: Lead[] }) {
  const [leads, setLeads] = useState(initial);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  const today = new Date(Date.now() + 3600000).toISOString().slice(0, 10);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (filter === "qualified" && !l.is_qualified) return false;
      if (filter === "due" && !(l.next_follow_up && l.next_follow_up <= today && !["client", "not_interested"].includes(l.follow_up_status))) return false;
      if (FOLLOW_UP_OPTIONS.some((o) => o.val === filter) && l.follow_up_status !== filter) return false;
      if (!q) return true;
      return [l.full_name, l.business_name, l.whatsapp_number, l.sector, l.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [leads, query, filter, today]);

  async function save(id: string, patch: Partial<Lead>) {
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setSaving(id);
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    }).catch(() => {});
    setSaving(null);
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.reload();
  }

  const maxSeries = Math.max(1, ...stats.series.map((s) => Math.max(s.visitors, s.leads)));

  const kpis = [
    { label: "Visitors", value: stats.visitors, sub: "Unique sessions", Icon: Eye },
    { label: "CTA clicks", value: stats.ctaClicks, sub: pct(stats.ctaClicks, stats.visitors) + " of visitors", Icon: MousePointerClick },
    { label: "Form started", value: stats.formStarts, sub: pct(stats.formStarts, stats.visitors) + " of visitors", Icon: FileText },
    { label: "Leads", value: stats.leads, sub: pct(stats.leads, stats.visitors) + " conversion", Icon: Users },
    { label: "Finished form", value: stats.step2, sub: pct(stats.step2, stats.leads) + " of leads", Icon: CheckCircle2 },
    { label: "Qualified", value: stats.qualified, sub: pct(stats.qualified, stats.leads) + " of leads", Icon: CheckCircle2 },
    { label: "Clicked pay", value: stats.payClicks, sub: pct(stats.payClicks, stats.leads) + " of leads", Icon: CreditCard },
    { label: "WhatsApp clicks", value: stats.whatsappClicks, sub: "From the form", Icon: MessageCircle },
  ];

  const funnel = [
    ["Visitors", stats.visitors],
    ["Started form", stats.formStarts],
    ["Left details", stats.leads],
    ["Finished form", stats.step2],
    ["Clicked pay", stats.payClicks],
  ] as const;

  return (
    <div className="container admin">
      <div className="nav-wrap">
        <nav className="nav-bar" aria-label="Dashboard navigation">
          <a href="/" className="brand">
            <span>
              <span style={{ color: "#111827" }}>owner</span>
              <span className="brand-accent-o">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" stroke="#E11D48" strokeWidth="2.6" />
                  <circle cx="10" cy="10" r="2.2" fill="#E11D48" />
                </svg>
              </span>
              <span style={{ color: "#111827" }}>sight</span>
            </span>
          </a>
          <div className="admin-nav-actions">
            <div className="admin-range" role="group" aria-label="Date range">
              {[
                ["7d", "7 days"],
                ["30d", "30 days"],
                ["all", "All time"],
              ].map(([val, label]) => (
                <a key={val} href={`/admin?range=${val}`} className={stats.range === val ? "active" : ""}>
                  {label}
                </a>
              ))}
            </div>
            <button type="button" className="admin-icon-btn" onClick={logout} aria-label="Sign out">
              <LogOut size={16} />
            </button>
          </div>
        </nav>
      </div>

      <section className="admin-head">
        <h1>Funnel dashboard</h1>
        {stats.dueFollowUps > 0 && (
          <button type="button" className="badge-err admin-due" onClick={() => setFilter("due")}>
            <CalendarClock size={13} /> {stats.dueFollowUps} follow-up{stats.dueFollowUps > 1 ? "s" : ""} due
          </button>
        )}
      </section>

      <div className="admin-kpis">
        {kpis.map(({ label, value, sub, Icon }) => (
          <div className="admin-kpi" key={label}>
            <span className="admin-kpi-icon">
              <Icon size={15} />
            </span>
            <small>{label}</small>
            <strong>{value}</strong>
            <span>{sub}</span>
          </div>
        ))}
      </div>

      <div className="admin-grid-2">
        <div className="admin-panel">
          <h3>Daily visitors and leads</h3>
          <div className="admin-chart">
            {stats.series.map((s) => (
              <div className="admin-chart-col" key={s.day} title={`${s.day}: ${s.visitors} visitors, ${s.leads} leads`}>
                <div className="admin-chart-bars">
                  <div className="admin-chart-bar v" style={{ height: `${(s.visitors / maxSeries) * 100}%` }} />
                  <div className="admin-chart-bar l" style={{ height: `${(s.leads / maxSeries) * 100}%` }} />
                </div>
                <span>{s.day.slice(8)}</span>
              </div>
            ))}
          </div>
          <div className="admin-legend">
            <span><i className="v" /> Visitors</span>
            <span><i className="l" /> Leads</span>
          </div>
        </div>

        <div className="admin-panel">
          <h3>Funnel</h3>
          <ul className="admin-funnel">
            {funnel.map(([label, n], i) => (
              <li key={label}>
                <div className="admin-bar-label">
                  <span>{label}</span>
                  <strong>
                    {n}
                    {i > 0 && <em> · {pct(n, funnel[i - 1][1])}</em>}
                  </strong>
                </div>
                <div className="admin-bar-track">
                  <div className="admin-bar-fill" style={{ width: `${(n / Math.max(1, funnel[0][1])) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="admin-grid-3">
        <Breakdown title="Visitors by source" rows={stats.bySource} />
        <Breakdown title="Leads by source" rows={stats.leadsBySource} />
        <Breakdown title="Follow-up pipeline" rows={stats.byFollowUp.map(([k, n]) => [FOLLOW_UP_OPTIONS.find((o) => o.val === k)?.label || k, n])} />
        <Breakdown title="Sector" rows={stats.bySector} />
        <Breakdown title="Biggest worry" rows={stats.byChallenge} />
        <Breakdown title="How soon" rows={stats.byUrgency} />
      </div>

      <section className="section-card admin-leads">
        <div className="admin-leads-head">
          <h2>Leads ({shown.length})</h2>
          <div className="admin-leads-tools">
            <label className="admin-search">
              <Search size={14} />
              <input
                type="search"
                placeholder="Search name, business, phone, notes"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter leads">
              <option value="all">All leads</option>
              <option value="qualified">Qualified only</option>
              <option value="due">Follow-up due</option>
              {FOLLOW_UP_OPTIONS.map((o) => (
                <option key={o.val} value={o.val}>
                  {o.label}
                </option>
              ))}
            </select>
            <a href="/api/admin/leads" className="secondary-btn admin-export">
              <Download size={14} /> Export CSV
            </a>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="admin-empty">No leads match yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name &amp; business</th>
                  <th>Sector &amp; size</th>
                  <th>Worry &amp; timing</th>
                  <th>Funnel</th>
                  <th>Follow-up</th>
                  <th>Next date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((l) => (
                  <Fragment key={l.id}>
                    <tr className={open === l.id ? "is-open" : ""}>
                      <td className="nowrap">{fmtDate(l.created_at)}</td>
                      <td>
                        <strong>{l.full_name}</strong>
                        <div className="muted">{l.business_name}</div>
                        <div className="muted">{l.whatsapp_number}</div>
                      </td>
                      <td>
                        {l.sector || "—"}
                        <div className="muted">
                          {[l.team_scale, l.branches].filter(Boolean).join(" · ")}
                        </div>
                      </td>
                      <td>
                        {l.primary_challenge || "—"}
                        <div className="muted">{l.urgency_timeline}</div>
                      </td>
                      <td>
                        <span className={l.is_qualified ? "badge-ok" : "admin-chip"}>
                          {FUNNEL_STATUS[l.status] || l.status}
                        </span>
                        {l.utm_source && <div className="muted">{l.utm_source}</div>}
                      </td>
                      <td>
                        <select
                          value={l.follow_up_status}
                          onChange={(e) => save(l.id, { follow_up_status: e.target.value })}
                          aria-label={`Follow-up status for ${l.full_name}`}
                        >
                          {FOLLOW_UP_OPTIONS.map((o) => (
                            <option key={o.val} value={o.val}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="date"
                          value={l.next_follow_up || ""}
                          onChange={(e) => save(l.id, { next_follow_up: e.target.value || null })}
                          aria-label={`Next follow-up for ${l.full_name}`}
                          className={l.next_follow_up && l.next_follow_up <= today ? "is-due" : ""}
                        />
                      </td>
                      <td className="nowrap">
                        <a
                          href={waLink(l.whatsapp_number, l.full_name)}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-icon-btn wa"
                          aria-label={`WhatsApp ${l.full_name}`}
                        >
                          <MessageCircle size={15} />
                        </a>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => setOpen(open === l.id ? null : l.id)}
                          aria-label="Notes"
                        >
                          <FileText size={15} />
                        </button>
                      </td>
                    </tr>
                    {open === l.id && (
                      <tr className="admin-notes-row">
                        <td colSpan={8}>
                          <label htmlFor={`notes-${l.id}`}>Notes {saving === l.id && <em>Saving…</em>}</label>
                          <textarea
                            id={`notes-${l.id}`}
                            defaultValue={l.notes || ""}
                            placeholder="What did they say? What's the next step?"
                            onBlur={(e) => {
                              if (e.target.value !== (l.notes || "")) save(l.id, { notes: e.target.value });
                            }}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
