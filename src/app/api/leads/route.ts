import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendTikTokServerEvent } from "@/lib/tiktokEvents";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      full_name,
      business_name,
      whatsapp_number,
      utm_source,
      utm_medium,
      utm_campaign,
      session_id,
      event_id,
      page_url,
    } = body;

    if (!full_name || !business_name || !whatsapp_number) {
      return NextResponse.json(
        { error: "Missing required contact fields." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ id: null, saved: false });
    }

    const { data, error } = await supabase
      .from("audit_leads")
      .insert([
        {
          full_name: String(full_name).trim(),
          business_name: String(business_name).trim(),
          whatsapp_number: String(whatsapp_number).trim(),
          utm_source: utm_source || null,
          utm_medium: utm_medium || null,
          utm_campaign: utm_campaign || null,
          session_id: typeof session_id === "string" ? session_id.slice(0, 64) : null,
          status: "stage1_captured",
        },
      ])
      .select("id")
      .single();

    if (error) {
      console.error("Supabase Stage 1 insert error:", error.message);
      return NextResponse.json({ id: null, saved: false });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip");
    const userAgent = request.headers.get("user-agent");

    await sendTikTokServerEvent({
      event: "SubmitForm",
      eventId: typeof event_id === "string" ? event_id : undefined,
      phone: String(whatsapp_number),
      url: typeof page_url === "string" ? page_url : undefined,
      ip,
      userAgent,
    });

    return NextResponse.json({ id: data.id, saved: true });
  } catch (err) {
    console.error("POST /api/leads error:", err);
    return NextResponse.json({ id: null, saved: false });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...fields } = body;

    if (!id) {
      return NextResponse.json({ updated: false });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ updated: false });
    }

    const allowedFields: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    const whitelist = [
      "sector",
      "team_scale",
      "branches",
      "primary_challenge",
      "urgency_timeline",
      "seriousness_tier",
      "is_qualified",
      "status",
    ];

    for (const key of whitelist) {
      if (fields[key] !== undefined) {
        allowedFields[key] = fields[key];
      }
    }

    const { error } = await supabase
      .from("audit_leads")
      .update(allowedFields)
      .eq("id", id);

    if (error) {
      console.error("Supabase update error:", error.message);
      return NextResponse.json({ updated: false });
    }

    return NextResponse.json({ updated: true });
  } catch (err) {
    console.error("PATCH /api/leads error:", err);
    return NextResponse.json({ updated: false });
  }
}
