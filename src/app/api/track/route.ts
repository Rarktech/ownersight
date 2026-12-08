import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const ALLOWED = new Set([
  "page_view",
  "cta_click",
  "form_start",
  "step1_submit",
  "step2_submit",
  "pay_click",
  "whatsapp_click",
  "starter_click",
  "testimonial_play",
]);

function clip(v: unknown, n = 120) {
  return typeof v === "string" ? v.slice(0, n) : null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!ALLOWED.has(body?.event)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ ok: false });

    const leadId =
      typeof body.lead_id === "string" && /^[0-9a-f-]{36}$/i.test(body.lead_id)
        ? body.lead_id
        : null;

    await supabase.from("funnel_events").insert({
      event: body.event,
      session_id: clip(body.session_id, 64),
      lead_id: leadId,
      utm_source: clip(body.utm_source),
      utm_medium: clip(body.utm_medium),
      utm_campaign: clip(body.utm_campaign),
      meta: body.meta && typeof body.meta === "object" ? body.meta : null,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
