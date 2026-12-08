import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const FOLLOW_UP = new Set(["new", "contacted", "audit_booked", "paid", "client", "not_interested"]);

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false }, { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ ok: false }, { status: 500 });

  const body = await request.json().catch(() => ({}));
  if (typeof body.id !== "string") return NextResponse.json({ ok: false }, { status: 400 });

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.follow_up_status === "string" && FOLLOW_UP.has(body.follow_up_status)) {
    update.follow_up_status = body.follow_up_status;
  }
  if (body.next_follow_up === null || (typeof body.next_follow_up === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.next_follow_up))) {
    update.next_follow_up = body.next_follow_up || null;
  }
  if (typeof body.notes === "string") update.notes = body.notes.slice(0, 4000);

  const { error } = await supabase.from("audit_leads").update(update).eq("id", body.id);
  return NextResponse.json({ ok: !error });
}

export async function GET() {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });
  const supabase = getSupabaseAdmin();
  if (!supabase) return new NextResponse("Supabase not configured", { status: 500 });

  const { data } = await supabase
    .from("audit_leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10000);

  const cols = [
    "created_at", "full_name", "business_name", "whatsapp_number", "sector", "team_scale",
    "branches", "primary_challenge", "urgency_timeline", "is_qualified", "status",
    "follow_up_status", "next_follow_up", "notes", "utm_source", "utm_medium", "utm_campaign",
  ];
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...(data || []).map((r) => cols.map((c) => esc((r as Record<string, unknown>)[c])).join(","))].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ownersight-leads.csv"`,
    },
  });
}
