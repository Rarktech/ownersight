import crypto from "crypto";

interface TikTokEventInput {
  event: string;
  eventId?: string;
  phone?: string;
  url?: string;
  ip?: string | null;
  userAgent?: string | null;
}

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim().toLowerCase();
}

export async function sendTikTokServerEvent({
  event,
  eventId,
  phone,
  url,
  ip,
  userAgent,
}: TikTokEventInput): Promise<void> {
  const pixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;
  const accessToken = process.env.TIKTOK_EVENTS_API_TOKEN;

  if (!pixelId || !accessToken) {
    return;
  }

  const user: Record<string, string> = {};
  if (phone) {
    const normalized = normalizePhone(phone);
    if (normalized) {
      user.phone = sha256(normalized);
    }
  }
  if (ip) user.ip = ip;
  if (userAgent) user.user_agent = userAgent;

  const payload = {
    event_source: "web",
    event_source_id: pixelId,
    data: [
      {
        event,
        event_time: Math.floor(Date.now() / 1000),
        ...(eventId ? { event_id: eventId } : {}),
        user,
        ...(url ? { page: { url } } : {}),
      },
    ],
  };

  try {
    const res = await fetch(
      "https://business-api.tiktok.com/open_api/v1.3/event/track/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Access-Token": accessToken,
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("TikTok Events API error:", res.status, text);
    }
  } catch (err) {
    console.error("TikTok Events API request failed:", err);
  }
}
