"use client";

import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Bell,
  Wallet,
  Boxes,
  Users,
  HeartHandshake,
  MessageCircle,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Clock,
  Camera,
  Banknote,
  CreditCard,
  Smartphone,
  Receipt,
  Truck,
  UserCheck,
  Send,
  Megaphone,
  Star,
  Store,
  Eye,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Sample data. Everything here is invented for demonstration only.    */
/* ------------------------------------------------------------------ */

type BranchKey = "all" | "main" | "second";
const BRANCHES: { key: BranchKey; label: string; factor: number }[] = [
  { key: "all", label: "All branches", factor: 1 },
  { key: "main", label: "Main branch", factor: 0.62 },
  { key: "second", label: "Second branch", factor: 0.38 },
];

const HOURLY = [42, 68, 95, 120, 160, 138, 110, 145, 170, 196, 150, 84]; // ₦'000, 8am–7pm
const HOUR_LABELS = ["8", "9", "10", "11", "12", "1", "2", "3", "4", "5", "6", "7"];

type Severity = "critical" | "warning" | "info";
type Alert = {
  id: number;
  severity: Severity;
  title: string;
  detail: string;
  who: string;
  time: string;
  branch: "main" | "second";
  Icon: typeof Bell;
};

const ALERTS: Alert[] = [
  { id: 1, severity: "critical", title: "Cash short at close", detail: "Expected ₦184,000 cash, ₦172,000 lodged. ₦12,000 missing.", who: "Shift B · Cashier 2", time: "7:42 PM", branch: "main", Icon: Banknote },
  { id: 2, severity: "critical", title: "Transfer to unknown account", detail: "Customer receipt shows payment to an account that is not your official account.", who: "Till 1", time: "3:18 PM", branch: "second", Icon: ShieldAlert },
  { id: 3, severity: "warning", title: "\"POS is down\" logged 4 times", detail: "POS reported down 4 times today. Your POS provider shows no outage.", who: "Cashier 1", time: "2:05 PM", branch: "main", Icon: CreditCard },
  { id: 4, severity: "warning", title: "Stock count doesn't match", detail: "Surprise count: Milk (tin) 2 cartons short. Photo proof attached.", who: "Store keeper", time: "1:30 PM", branch: "main", Icon: Boxes },
  { id: 5, severity: "warning", title: "3 discounts without approval", detail: "Discounts above 10% given 3 times without manager approval (₦8,400 total).", who: "Sales rep 3", time: "12:47 PM", branch: "second", Icon: Receipt },
  { id: 6, severity: "warning", title: "Supplier price jumped", detail: "Noodles (carton) now ₦12,600, up 12% from last order.", who: "Purchasing", time: "11:10 AM", branch: "main", Icon: Truck },
  { id: 7, severity: "info", title: "Late clock-in", detail: "Clocked in at 9:10 AM. Shift starts 8:30 AM.", who: "Sales rep 2", time: "9:10 AM", branch: "second", Icon: Clock },
  { id: 8, severity: "info", title: "Anonymous tip received", detail: "A tip was submitted about stock leaving through the back door.", who: "Tip line", time: "Yesterday", branch: "main", Icon: MessageCircle },
];

const PAYMENTS = [
  { method: "Transfers", Icon: Smartphone, recorded: 612000, received: 612000 },
  { method: "POS", Icon: CreditCard, recorded: 452500, received: 452500 },
  { method: "Cash", Icon: Banknote, recorded: 184000, received: 172000 },
];

const TRANSACTIONS = [
  { time: "7:31 PM", staff: "Cashier 2", method: "Cash", amount: 18500, status: "flagged" },
  { time: "7:12 PM", staff: "Cashier 1", method: "Transfer", amount: 42000, status: "matched" },
  { time: "6:58 PM", staff: "Cashier 2", method: "POS", amount: 9800, status: "matched" },
  { time: "6:40 PM", staff: "Sales rep 3", method: "Transfer", amount: 125000, status: "pending" },
  { time: "6:22 PM", staff: "Cashier 1", method: "Cash", amount: 6200, status: "matched" },
  { time: "6:05 PM", staff: "Cashier 1", method: "POS", amount: 31400, status: "matched" },
];

const STOCK = [
  { item: "Milk (tin), carton", expected: 24, counted: 22, reorder: 10, photo: true },
  { item: "Noodles, carton", expected: 41, counted: 41, reorder: 15, photo: true },
  { item: "Vegetable oil, 5L", expected: 18, counted: 18, reorder: 8, photo: true },
  { item: "Rice, 50kg bag", expected: 7, counted: 7, reorder: 10, photo: false },
  { item: "Sugar, carton", expected: 12, counted: 11, reorder: 6, photo: true },
  { item: "Soft drinks, crate", expected: 30, counted: 30, reorder: 12, photo: false },
];

const STAFF = [
  { name: "Cashier 1", role: "Cashier", shift: "Morning", clockIn: "8:24 AM", sales: 386000, flags: 1, score: 88 },
  { name: "Cashier 2", role: "Cashier", shift: "Evening", clockIn: "1:58 PM", sales: 342500, flags: 2, score: 64 },
  { name: "Sales rep 2", role: "Sales", shift: "Morning", clockIn: "9:10 AM", sales: 198000, flags: 1, score: 76 },
  { name: "Sales rep 3", role: "Sales", shift: "Morning", clockIn: "8:29 AM", sales: 241000, flags: 1, score: 71 },
  { name: "Store keeper", role: "Stock", shift: "Morning", clockIn: "8:15 AM", sales: 0, flags: 0, score: 95 },
  { name: "Manager", role: "Manager", shift: "Full day", clockIn: "8:02 AM", sales: 81000, flags: 0, score: 97 },
];

const CUSTOMERS = [
  { name: "Customer A", last: "34 days ago", spend: 186000, action: "Win-back message due" },
  { name: "Customer B", last: "Asked price yesterday", spend: 0, action: "Follow-up due today" },
  { name: "Customer C", last: "Birthday on Friday", spend: 92000, action: "Birthday message scheduled" },
  { name: "Customer D", last: "Bought today", spend: 54000, action: "Review request sent" },
];

/* ------------------------------------------------------------------ */

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

const SEVERITY_META: Record<Severity, { label: string; cls: string; Icon: typeof Bell }> = {
  critical: { label: "Critical", cls: "sev-critical", Icon: AlertTriangle },
  warning: { label: "Check this", cls: "sev-warning", Icon: AlertTriangle },
  info: { label: "FYI", cls: "sev-info", Icon: Info },
};

type Tab = "overview" | "alerts" | "money" | "stock" | "staff" | "customers";
const TABS: { key: Tab; label: string; Icon: typeof Bell }[] = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "alerts", label: "Alerts", Icon: Bell },
  { key: "money", label: "Money", Icon: Wallet },
  { key: "stock", label: "Stock", Icon: Boxes },
  { key: "staff", label: "Staff", Icon: Users },
  { key: "customers", label: "Customers", Icon: HeartHandshake },
];

function Kpi({ label, value, sub, tone, Icon }: { label: string; value: string; sub: string; tone?: "up" | "down" | "warn"; Icon: typeof Bell }) {
  return (
    <div className="admin-kpi">
      <span className="admin-kpi-icon"><Icon size={15} /></span>
      <small>{label}</small>
      <strong>{value}</strong>
      <span className={tone ? `kpi-${tone}` : ""}>
        {tone === "up" && <TrendingUp size={12} />} {tone === "down" && <TrendingDown size={12} />} {sub}
      </span>
    </div>
  );
}

function AlertCard({ a, resolved, onResolve }: { a: Alert; resolved: boolean; onResolve: () => void }) {
  const meta = SEVERITY_META[a.severity];
  return (
    <div className={`demo-alert ${meta.cls}${resolved ? " is-resolved" : ""}`}>
      <span className="demo-alert-icon"><a.Icon size={16} /></span>
      <div className="demo-alert-body">
        <div className="demo-alert-top">
          <strong>{a.title}</strong>
          <span className="demo-sev">{resolved ? "Resolved" : meta.label}</span>
        </div>
        <p>{a.detail}</p>
        <div className="demo-alert-meta">
          <span>{a.who}</span>
          <span>·</span>
          <span>{a.branch === "main" ? "Main branch" : "Second branch"}</span>
          <span>·</span>
          <span>{a.time}</span>
        </div>
        {!resolved && (
          <div className="demo-alert-actions">
            <button type="button" className="demo-btn ghost"><MessageCircle size={13} /> Message staff</button>
            <button type="button" className="demo-btn" onClick={onResolve}><CheckCircle2 size={13} /> Mark resolved</button>
          </div>
        )}
      </div>
    </div>
  );
}

function WhatsAppPreview({ factor }: { factor: number }) {
  return (
    <div className="admin-panel">
      <h3>Evening WhatsApp report</h3>
      <div className="wa-phone">
        <div className="wa-head">
          <span className="wa-avatar">OS</span>
          <div>
            <strong>OwnerSight</strong>
            <small>Business account</small>
          </div>
        </div>
        <div className="wa-body">
          <div className="wa-bubble">
            <p><strong>Good evening boss 👋 Here&apos;s your day:</strong></p>
            <p>💰 Sales: {naira(1248500 * factor)}<br />🏦 Received in bank: {naira(1236500 * factor)}<br />⚠️ Gap: {naira(12000 * factor)} (cash, Shift B)</p>
            <p>📦 Stock: 2 cartons of milk short, photo attached<br />👥 Staff: 9 of 10 on time, 1 late (9:10 AM)</p>
            <p>🔔 2 critical alerts need you. Tap to open your dashboard.</p>
            <span className="wa-time">8:00 PM ✓✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemoDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [branch, setBranch] = useState<BranchKey>("all");
  const [resolved, setResolved] = useState<number[]>([]);
  const [alertFilter, setAlertFilter] = useState<"all" | Severity>("all");

  const factor = BRANCHES.find((b) => b.key === branch)!.factor;
  const alerts = useMemo(
    () => ALERTS.filter((a) => branch === "all" || a.branch === branch),
    [branch]
  );
  const openAlerts = alerts.filter((a) => !resolved.includes(a.id));
  const criticalOpen = openAlerts.filter((a) => a.severity === "critical").length;
  const resolve = (id: number) => setResolved((r) => [...r, id]);
  const maxHour = Math.max(...HOURLY);

  const revenue = 1248500 * factor;
  const received = 1236500 * factor;
  const expenses = 312400 * factor;

  return (
    <div className="container admin demo">
      <div className="demo-banner">
        <Eye size={14} /> Demo dashboard with sample data. No real business, staff or customer is shown.
      </div>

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
            <span className="demo-live"><span className="dot" /> Live</span>
            <button type="button" className="admin-icon-btn demo-bell" onClick={() => setTab("alerts")} aria-label={`${openAlerts.length} open alerts`}>
              <Bell size={16} />
              {openAlerts.length > 0 && <span className="demo-bell-count">{openAlerts.length}</span>}
            </button>
          </div>
        </nav>
      </div>

      <section className="admin-head">
        <div>
          <h1>Good evening, Boss</h1>
          <p className="demo-sub"><Store size={14} /> Sample Supermarket · Today, 7:45 PM</p>
        </div>
        <select value={branch} onChange={(e) => setBranch(e.target.value as BranchKey)} aria-label="Choose branch">
          {BRANCHES.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
        </select>
      </section>

      <div className="demo-tabs" role="tablist" aria-label="Dashboard sections">
        {TABS.map(({ key, label, Icon }) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>
            <Icon size={16} />
            <span>{label}</span>
            {key === "alerts" && openAlerts.length > 0 && <em>{openAlerts.length}</em>}
          </button>
        ))}
      </div>

      {/* ---------------- OVERVIEW ---------------- */}
      {tab === "overview" && (
        <>
          {criticalOpen > 0 && (
            <button type="button" className="demo-critical-strip" onClick={() => setTab("alerts")}>
              <AlertTriangle size={16} /> {criticalOpen} critical alert{criticalOpen > 1 ? "s" : ""} need your attention. Tap to review.
            </button>
          )}
          <div className="admin-kpis">
            <Kpi label="Sales today" value={naira(revenue)} sub="12% vs last Tuesday" tone="up" Icon={TrendingUp} />
            <Kpi label="Received in bank" value={naira(received)} sub={`${naira(revenue - received)} not matched`} tone="warn" Icon={Wallet} />
            <Kpi label="Expenses today" value={naira(expenses)} sub="Diesel, supplies, transport" Icon={Receipt} />
            <Kpi label="Estimated profit" value={naira(revenue * 0.21)} sub="21% margin" tone="up" Icon={TrendingUp} />
            <Kpi label="Transactions" value={String(Math.round(286 * factor))} sub="Avg. ₦4,365 each" Icon={Receipt} />
            <Kpi label="Staff on duty" value={branch === "all" ? "9 / 10" : branch === "main" ? "6 / 6" : "3 / 4"} sub="1 late today" tone="warn" Icon={UserCheck} />
            <Kpi label="Stock alerts" value="3" sub="2 short, 1 low" tone="warn" Icon={Boxes} />
            <Kpi label="Open alerts" value={String(openAlerts.length)} sub={`${criticalOpen} critical`} tone={criticalOpen ? "down" : undefined} Icon={Bell} />
          </div>

          <div className="admin-grid-2">
            <div className="admin-panel">
              <h3>Sales by hour (₦&apos;000)</h3>
              <div className="admin-chart">
                {HOURLY.map((v, i) => (
                  <div className="admin-chart-col" key={i} title={`${HOUR_LABELS[i]}: ${naira(v * 1000 * factor)}`}>
                    <div className="admin-chart-bars">
                      <div className="admin-chart-bar l demo-wide" style={{ height: `${(v / maxHour) * 100}%` }} />
                    </div>
                    <span>{HOUR_LABELS[i]}</span>
                  </div>
                ))}
              </div>
              <p className="demo-note">Busiest hour: 5 PM. Slowest: 8 AM.</p>
            </div>

            <div className="admin-panel">
              <h3>Latest alerts</h3>
              <div className="demo-alert-list compact">
                {openAlerts.slice(0, 3).map((a) => (
                  <AlertCard key={a.id} a={a} resolved={false} onResolve={() => resolve(a.id)} />
                ))}
                {openAlerts.length === 0 && <p className="admin-empty">All clear. No open alerts.</p>}
              </div>
              <button type="button" className="secondary-btn" onClick={() => setTab("alerts")}>See all alerts</button>
            </div>
          </div>

          <div className="admin-grid-3">
            <div className="admin-panel">
              <h3>How customers paid</h3>
              <ul className="admin-bars">
                {PAYMENTS.map((p) => (
                  <li key={p.method}>
                    <div className="admin-bar-label"><span>{p.method}</span><strong>{naira(p.recorded * factor)}</strong></div>
                    <div className="admin-bar-track"><div className="admin-bar-fill" style={{ width: `${(p.recorded / 612000) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="admin-panel">
              <h3>Branch comparison</h3>
              <ul className="admin-bars">
                {[["Main branch", 774070, 23], ["Second branch", 474430, 18]].map(([n, v, m]) => (
                  <li key={n as string}>
                    <div className="admin-bar-label"><span>{n} · {m}% margin</span><strong>{naira(v as number)}</strong></div>
                    <div className="admin-bar-track"><div className="admin-bar-fill" style={{ width: `${((v as number) / 774070) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </div>
            <WhatsAppPreview factor={factor} />
          </div>
        </>
      )}

      {/* ---------------- ALERTS ---------------- */}
      {tab === "alerts" && (
        <div className="admin-grid-2">
          <div className="admin-panel">
            <div className="demo-panel-head">
              <h3>Alerts ({openAlerts.length} open)</h3>
              <select value={alertFilter} onChange={(e) => setAlertFilter(e.target.value as "all" | Severity)} aria-label="Filter alerts">
                <option value="all">All</option>
                <option value="critical">Critical</option>
                <option value="warning">Check this</option>
                <option value="info">FYI</option>
              </select>
            </div>
            <div className="demo-alert-list">
              {alerts
                .filter((a) => alertFilter === "all" || a.severity === alertFilter)
                .map((a) => (
                  <AlertCard key={a.id} a={a} resolved={resolved.includes(a.id)} onResolve={() => resolve(a.id)} />
                ))}
            </div>
          </div>
          <div className="demo-stack">
            <div className="admin-panel">
              <h3>How alerts reach you</h3>
              <div className="wa-phone small">
                <div className="wa-body">
                  <div className="wa-bubble alert">
                    <p><strong>🚨 OwnerSight alert</strong></p>
                    <p>Cash short at close: ₦12,000 missing (Main branch, Shift B).</p>
                    <p>Tap to see details and photo proof.</p>
                    <span className="wa-time">7:42 PM ✓✓</span>
                  </div>
                </div>
              </div>
              <p className="demo-note">Critical alerts come instantly on WhatsApp. Everything else waits for your evening report.</p>
            </div>
            <div className="admin-panel">
              <h3>What we watch for</h3>
              <ul className="demo-checks">
                {["Money that doesn't reach your account", "Too many \"POS is down\" claims", "Discounts and cancelled sales without approval", "Stock counts that don't match", "Supplier price jumps", "Late or missing staff", "Anonymous tips from staff and customers"].map((t) => (
                  <li key={t}><CheckCircle2 size={14} /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MONEY ---------------- */}
      {tab === "money" && (
        <>
          <div className="admin-panel demo-gap">
            <h3>Sales vs. money received</h3>
            <div className="demo-recon">
              {PAYMENTS.map((p) => {
                const diff = (p.recorded - p.received) * factor;
                return (
                  <div className={`demo-recon-row${diff ? " is-gap" : ""}`} key={p.method}>
                    <span className="demo-recon-method"><p.Icon size={16} /> {p.method}</span>
                    <span><small>Recorded</small>{naira(p.recorded * factor)}</span>
                    <span><small>Received</small>{naira(p.received * factor)}</span>
                    <span className="demo-recon-diff">
                      {diff ? <><AlertTriangle size={13} /> {naira(diff)} short</> : <><CheckCircle2 size={13} /> Matched</>}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="admin-grid-2">
            <div className="admin-panel">
              <h3>Latest transactions</h3>
              <div className="admin-table-wrap">
                <table className="admin-table demo-table">
                  <thead><tr><th>Time</th><th>Staff</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {TRANSACTIONS.map((t, i) => (
                      <tr key={i}>
                        <td className="nowrap">{t.time}</td>
                        <td>{t.staff}</td>
                        <td>{t.method}</td>
                        <td className="nowrap">{naira(t.amount * factor)}</td>
                        <td>
                          <span className={t.status === "matched" ? "badge-ok" : t.status === "flagged" ? "badge-err" : "admin-chip"}>
                            {t.status === "matched" ? "Matched" : t.status === "flagged" ? "Flagged" : "Waiting"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="admin-panel">
              <h3>Expenses today</h3>
              <ul className="admin-bars">
                {[["Diesel", 128000], ["Supplies", 96400], ["Transport", 54000], ["Staff lunch", 34000]].map(([n, v]) => (
                  <li key={n as string}>
                    <div className="admin-bar-label"><span>{n}</span><strong>{naira((v as number) * factor)}</strong></div>
                    <div className="admin-bar-track"><div className="admin-bar-fill" style={{ width: `${((v as number) / 128000) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
              <p className="demo-note">Diesel is 18% higher than your weekly average. Worth a look.</p>
            </div>
          </div>
        </>
      )}

      {/* ---------------- STOCK ---------------- */}
      {tab === "stock" && (
        <div className="admin-grid-2">
          <div className="admin-panel">
            <h3>Today&apos;s surprise stock count</h3>
            <div className="admin-table-wrap">
              <table className="admin-table demo-table">
                <thead><tr><th>Item</th><th>Should be</th><th>Counted</th><th>Status</th><th>Proof</th></tr></thead>
                <tbody>
                  {STOCK.map((s) => {
                    const short = s.expected - s.counted;
                    const low = s.counted <= s.reorder;
                    return (
                      <tr key={s.item}>
                        <td>{s.item}</td>
                        <td>{s.expected}</td>
                        <td>{s.counted}</td>
                        <td>
                          {short > 0 ? <span className="badge-err">{short} short</span> : low ? <span className="admin-chip">Low, reorder</span> : <span className="badge-ok">OK</span>}
                        </td>
                        <td>{s.photo ? <Camera size={15} aria-label="Photo attached" /> : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div className="demo-stack">
            <div className="admin-panel">
              <h3>Stock summary</h3>
              <div className="demo-mini-kpis">
                <div><small>Stock value</small><strong>{naira(8420000 * factor)}</strong></div>
                <div><small>Short today</small><strong className="kpi-down">{naira(23600 * factor)}</strong></div>
                <div><small>Items to reorder</small><strong>1</strong></div>
                <div><small>Next surprise count</small><strong>Random</strong></div>
              </div>
            </div>
            <div className="admin-panel">
              <h3>Supplier prices</h3>
              <ul className="demo-checks">
                <li className="warn"><TrendingUp size={14} /> Noodles: ₦12,600 per carton (+12%)</li>
                <li><CheckCircle2 size={14} /> Vegetable oil: no change</li>
                <li><CheckCircle2 size={14} /> Sugar: ₦300 cheaper this week</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- STAFF ---------------- */}
      {tab === "staff" && (
        <div className="admin-panel">
          <h3>Staff today</h3>
          <div className="demo-staff">
            {STAFF.map((s) => (
              <div className="demo-staff-card" key={s.name}>
                <div className="demo-staff-top">
                  <span className="demo-avatar">{s.name.split(" ").map((w) => w[0]).join("")}</span>
                  <div>
                    <strong>{s.name}</strong>
                    <small>{s.role} · {s.shift}</small>
                  </div>
                  <span className={`demo-score ${s.score >= 85 ? "good" : s.score >= 70 ? "ok" : "low"}`}>{s.score}</span>
                </div>
                <div className="demo-staff-stats">
                  <span><Clock size={12} /> In: {s.clockIn}</span>
                  <span><Wallet size={12} /> {s.sales ? naira(s.sales * factor) : "No sales role"}</span>
                  <span className={s.flags ? "kpi-down" : ""}><AlertTriangle size={12} /> {s.flags} flag{s.flags === 1 ? "" : "s"}</span>
                </div>
                {s.score >= 95 && <div className="demo-star"><Star size={12} /> Honest staff of the week</div>}
              </div>
            ))}
          </div>
          <p className="demo-note">Scores come from punctuality, cash matching, stock accuracy and approved discounts. Honest staff get credit, not suspicion.</p>
        </div>
      )}

      {/* ---------------- CUSTOMERS ---------------- */}
      {tab === "customers" && (
        <>
          <div className="admin-kpis">
            <Kpi label="Customers saved" value="1,284" sub="With their permission" Icon={Users} />
            <Kpi label="Came back this month" value="212" sub="From win-back messages" tone="up" Icon={HeartHandshake} />
            <Kpi label="Follow-ups due" value="14" sub="Asked price, didn't buy" tone="warn" Icon={Send} />
            <Kpi label="New reviews" value="9" sub="Google reviews this month" tone="up" Icon={Star} />
          </div>
          <div className="admin-grid-2">
            <div className="admin-panel">
              <h3>Who to message today</h3>
              <div className="demo-alert-list">
                {CUSTOMERS.map((c) => (
                  <div className="demo-alert sev-info" key={c.name}>
                    <span className="demo-alert-icon"><HeartHandshake size={16} /></span>
                    <div className="demo-alert-body">
                      <div className="demo-alert-top"><strong>{c.name}</strong><span className="demo-sev">{c.spend ? naira(c.spend) + " spent" : "New lead"}</span></div>
                      <p>{c.last}</p>
                      <div className="demo-alert-actions">
                        <button type="button" className="demo-btn"><MessageCircle size={13} /> {c.action}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="admin-panel">
              <h3>Planned campaigns</h3>
              <ul className="demo-checks">
                <li><Megaphone size={14} /> Christmas offer · sends 20 Dec to 1,284 customers</li>
                <li><Megaphone size={14} /> New Year restock reminder · sends 2 Jan</li>
                <li><Megaphone size={14} /> Valentine&apos;s bundle · draft</li>
              </ul>
              <p className="demo-note">Customers only get messages if they agreed at checkout.</p>
            </div>
          </div>
        </>
      )}

      <section className="demo-cta">
        <h2>Want this for your business?</h2>
        <p>Every business is set up to fit how it already runs. It starts with a Leakage Audit.</p>
        <a href="/#audit-form-card" className="cta-btn">
          <span className="cta-btn-main">Book My Audit</span>
        </a>
      </section>
    </div>
  );
}
