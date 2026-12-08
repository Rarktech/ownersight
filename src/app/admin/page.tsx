import type { Metadata } from "next";
import { isAdmin } from "@/lib/adminAuth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard, { type Lead, type Stats } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard | OwnerSight",
  robots: { index: false, follow: false },
};

const RANGES: Record<string, number | null> = { "7d": 7, "30d": 30, all: null };

type EventRow = { event: string; session_id: string | null; created_at: string; utm_source: string | null };

function dayKey(iso: string) {
  // Group by Lagos day
  return new Date(new Date(iso).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

function countBy<T>(rows: T[], key: (r: T) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = key(r) || "Unknown";
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  if (!(await isAdmin())) return <AdminLogin />;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return (
      <div className="container">
        <section className="section-card" style={{ marginTop: 24 }}>
          <h2>Supabase is not connected</h2>
          <p>Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.</p>
        </section>
      </div>
    );
  }

  const { range: rawRange } = await searchParams;
  const range = rawRange && rawRange in RANGES ? rawRange : "30d";
  const days = RANGES[range];
  const since = days ? new Date(Date.now() - days * 86400000).toISOString() : "1970-01-01T00:00:00Z";

  const [{ data: leadsData }, { data: eventsData }] = await Promise.all([
    supabase.from("audit_leads").select("*").gte("created_at", since).order("created_at", { ascending: false }).limit(5000),
    supabase.from("funnel_events").select("event, session_id, created_at, utm_source").gte("created_at", since).order("created_at", { ascending: false }).limit(50000),
  ]);

  const leads = (leadsData || []) as Lead[];
  const events = (eventsData || []) as EventRow[];

  const uniq = (ev: string) => new Set(events.filter((e) => e.event === ev).map((e) => e.session_id || e.created_at)).size;
  const visitors = uniq("page_view");
  const ctaClicks = uniq("cta_click");
  const formStarts = uniq("form_start");
  const step2 = leads.filter((l) => l.status !== "stage1_captured").length;
  const qualified = leads.filter((l) => l.is_qualified).length;
  const payClicks = uniq("pay_click");
  const whatsappClicks = uniq("whatsapp_click") + uniq("starter_click");

  const today = dayKey(new Date().toISOString());
  const dueFollowUps = leads.filter(
    (l) => l.next_follow_up && l.next_follow_up <= today && !["client", "not_interested"].includes(l.follow_up_status)
  ).length;

  // Daily series (last 14 days, or range if shorter)
  const seriesDays = Math.min(days ?? 14, 14);
  const series: { day: string; visitors: number; leads: number }[] = [];
  for (let i = seriesDays - 1; i >= 0; i--) {
    const d = dayKey(new Date(Date.now() - i * 86400000).toISOString());
    series.push({
      day: d,
      visitors: new Set(events.filter((e) => e.event === "page_view" && dayKey(e.created_at) === d).map((e) => e.session_id)).size,
      leads: leads.filter((l) => dayKey(l.created_at) === d).length,
    });
  }

  const pageViewEvents = events.filter((e) => e.event === "page_view");
  const stats: Stats = {
    range,
    visitors,
    ctaClicks,
    formStarts,
    leads: leads.length,
    step2,
    qualified,
    payClicks,
    whatsappClicks,
    dueFollowUps,
    series,
    bySource: countBy(pageViewEvents, (e) => e.utm_source),
    leadsBySource: countBy(leads, (l) => l.utm_source),
    bySector: countBy(leads.filter((l) => l.sector), (l) => l.sector),
    byChallenge: countBy(leads.filter((l) => l.primary_challenge), (l) => l.primary_challenge),
    byUrgency: countBy(leads.filter((l) => l.urgency_timeline), (l) => l.urgency_timeline),
    byFollowUp: countBy(leads, (l) => l.follow_up_status),
  };

  return <AdminDashboard stats={stats} leads={leads} />;
}
