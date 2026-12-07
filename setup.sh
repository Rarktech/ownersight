#!/usr/bin/env bash
set -e

mkdir -p supabase src/lib src/app/api/leads src/components

cat << 'EOF' > package.json
{
  "name": "ownersight",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
EOF

cat << 'EOF' > tsconfig.json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF

cat << 'EOF' > next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
EOF

cat << 'EOF' > .gitignore
/node_modules
/.next/
/out/
/build
.DS_Store
*.pem
npm-debug.log*
.env*.local
.vercel
next-env.d.ts
EOF

cat << 'EOF' > .env.example
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

NEXT_PUBLIC_WHATSAPP_NUMBER=2348000000000
NEXT_PUBLIC_DISPLAY_PHONE=+234 800 000 0000
NEXT_PUBLIC_BUSINESS_ADDRESS=14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria
NEXT_PUBLIC_PAYSTACK_URL=
NEXT_PUBLIC_YOUTUBE_VIDEO_ID=
EOF

cp .env.example .env.local

cat << 'EOF' > supabase/schema.sql
create table if not exists public.audit_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null,
  business_name text not null,
  whatsapp_number text not null,
  sector text,
  team_scale text,
  branches text,
  primary_challenge text,
  urgency_timeline text,
  seriousness_tier text,
  is_qualified boolean default false,
  status text not null default 'stage1_captured',
  utm_source text,
  utm_medium text,
  utm_campaign text
);

create table if not exists public.cohort_config (
  id int primary key default 1,
  cohort_label text not null default 'December Cohort',
  cutoff_text text not null default 'December 20',
  spots_remaining int not null default 6
);

insert into public.cohort_config (id, cohort_label, cutoff_text, spots_remaining)
values (1, 'December Cohort', 'December 20', 6)
on conflict (id) do nothing;

alter table public.audit_leads enable row level security;
alter table public.cohort_config enable row level security;
EOF

cat << 'EOF' > src/lib/supabaseAdmin.ts
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getSupabaseAdmin() {
  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
}
EOF

cat << 'EOF' > src/app/api/leads/route.ts
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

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
          status: "stage1_captured",
        },
      ])
      .select("id")
      .single();

    if (error) {
      console.error("Supabase Stage 1 insert error:", error.message);
      return NextResponse.json({ id: null, saved: false });
    }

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
EOF

cat << 'EOF' > src/app/layout.tsx
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "OwnerSight | Daily Business Oversight & Margin Protection",
  description:
    "An independent oversight layer for Nigerian business owners. Track transfers, branch margins, and stock without standing behind the counter.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
EOF

cat << 'EOF' > src/app/globals.css
:root {
  --bg: #F3F4F6;
  --surface: #FFFFFF;
  --surface-soft: #F9FAFB;
  --ink: #111827;
  --ink-muted: #4B5563;
  --ink-subtle: #6B7280;
  --border: #E5E7EB;
  --purple-top: #744FFF;
  --purple-bottom: #532FE8;
  --purple-shadow: rgba(83, 47, 232, 0.35);
  --red-accent: #DC2626;
  --green-accent: #16A34A;
  --blue-highlight: #CFE8FF;
  --amber-bg: #FFFBEB;
  --amber-border: #F59E0B;
  --radius-lg: 18px;
  --radius-md: 12px;
  --shadow-card: 0 12px 32px -12px rgba(17, 24, 39, 0.08), 0 1px 3px rgba(17, 24, 39, 0.04);
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html {
  scroll-behavior: smooth;
  overflow-x: hidden;
  max-width: 100%;
}

body {
  font-family: var(--font-inter), -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--bg);
  color: var(--ink);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
  max-width: 100%;
}

h1, h2, h3, h4 {
  font-family: var(--font-jakarta), var(--font-inter), sans-serif;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--ink);
}

a { color: inherit; text-decoration: none; }

.hero-grid > *,
.compare-grid > *,
.bento-3 > *,
.steps-grid > *,
.timeline-grid > *,
.tiers-grid > *,
.stack-grid > *,
.bundle-preview > *,
.tile-grid-2 > *,
.tile-grid-3 > * {
  min-width: 0;
}

.urgency-strip {
  background: #111827;
  color: #F9FAFB;
  font-size: 13px;
  font-weight: 500;
  padding: 9px 14px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.urgency-strip .dot {
  width: 8px;
  height: 8px;
  background: #22C55E;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.25);
}
.urgency-strip strong { color: #FBBF24; }

.container {
  max-width: 1080px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

.nav-wrap { padding: 18px 0 10px; }
.nav-bar {
  background: #FFFFFF;
  border: 1px solid #ECEEF2;
  border-radius: 14px;
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 4px 16px rgba(17, 24, 39, 0.04);
}
.brand {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-jakarta), sans-serif;
  font-weight: 800;
  font-size: 18px;
  letter-spacing: -0.03em;
  color: #111827;
  white-space: nowrap;
}
.brand-accent-o { display: inline-flex; align-items: center; justify-content: center; }
.brand-accent-o svg { width: 16px; height: 16px; display: block; }

.nav-avatars-group {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}
.avatar-stack { display: inline-flex; align-items: center; flex-shrink: 0; }
.avatar-circle {
  width: 28px; height: 28px; border-radius: 50%; border: 2px solid #FFFFFF;
  margin-left: -8px; display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E7EB; box-shadow: 0 1px 3px rgba(0,0,0,0.08);
}
.avatar-circle:first-child { margin-left: 0; }
.avatar-circle.c1 { background: linear-gradient(135deg, #DBEAFE, #93C5FD); color: #1E3A8A; }
.avatar-circle.c2 { background: linear-gradient(135deg, #FCE7F3, #F9A8D4); color: #831843; }
.avatar-circle.c3 { background: linear-gradient(135deg, #DCFCE7, #86EFAC); color: #14532D; }
.avatar-circle.c4 { background: linear-gradient(135deg, #FEF3C7, #FCD34D); color: #78350F; }
.avatar-circle.badge-blue {
  background: linear-gradient(180deg, #2563EB 0%, #1D4ED8 100%);
  color: #FFFFFF; font-size: 10px; font-weight: 800; letter-spacing: -0.02em;
}
.nav-trust-text { font-size: 13.5px; font-weight: 600; color: #111827; white-space: nowrap; }

.hero { padding: 26px 0 44px; text-align: center; }
.hero h1 { font-size: clamp(28px, 4.8vw, 48px); font-weight: 800; max-width: 840px; margin: 0 auto 14px; }
.hero-sub { font-size: 16.5px; color: var(--ink-muted); max-width: 680px; margin: 0 auto 28px; }

.hero-grid {
  display: grid;
  grid-template-columns: 1.06fr 0.94fr;
  gap: 24px;
  align-items: start;
  text-align: left;
}

.vsl-box {
  position: relative; background: #1F2937; border-radius: var(--radius-lg);
  aspect-ratio: 16 / 9.5; overflow: hidden; border: 1px solid var(--border);
  box-shadow: var(--shadow-card); display: flex; flex-direction: column;
  align-items: center; justify-content: center; color: #fff;
  background-image: radial-gradient(circle at 30% 20%, rgba(116, 79, 255, 0.28), transparent 60%), linear-gradient(135deg, #1E293B 0%, #0F172A 100%);
}
.vsl-box iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.vsl-placeholder-content { padding: 20px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.vsl-badge-pill {
  display: inline-flex; align-items: center; gap: 6px;
  background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2);
  color: #F9FAFB; font-size: 12px; font-weight: 600; padding: 5px 12px; border-radius: 999px;
}
.vsl-placeholder-content h3 { color: #FFFFFF; font-size: 18px; max-width: 380px; }
.vsl-placeholder-content p { color: #CBD5E1; font-size: 13px; max-width: 360px; }

.dark-promo-banner {
  margin-top: 14px;
  background: linear-gradient(135deg, #18181B 0%, #27272A 100%);
  border-radius: var(--radius-md); padding: 16px; color: #FFFFFF;
  display: flex; align-items: center; gap: 14px; border: 1px solid #3F3F46;
  box-shadow: var(--shadow-card);
}
.shield-mini {
  width: 60px; height: 66px; flex-shrink: 0;
  background: linear-gradient(180deg, #27272A, #111827);
  border: 2px solid #52525B; border-radius: 12px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; font-size: 9.5px; font-weight: 800; letter-spacing: 0.04em; color: #FDE68A;
}
.promo-tag {
  display: inline-block; background: linear-gradient(90deg, #DC2626, #EA580C);
  color: #fff; font-size: 10px; font-weight: 800; letter-spacing: 0.05em;
  padding: 3px 9px; border-radius: 999px; margin-bottom: 6px; text-transform: uppercase;
}
.dark-promo-banner h3 { color: #FFFFFF; font-size: 14.5px; font-weight: 700; margin-bottom: 3px; }
.dark-promo-banner p { font-size: 12px; color: #D4D4D8; }

.proof-card {
  margin-top: 14px; background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--radius-md); padding: 16px;
  display: flex; align-items: flex-start; gap: 14px; box-shadow: var(--shadow-card);
}
.proof-stat-box {
  width: 66px; height: 66px; flex-shrink: 0; border-radius: 10px;
  background: #FEF2F2; border: 1px solid #FECACA;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  color: var(--red-accent); font-weight: 800;
}
.proof-stat-box span { font-size: 19px; line-height: 1; }
.proof-stat-box small { font-size: 9.5px; text-transform: uppercase; margin-top: 2px; }
.proof-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; flex-wrap: wrap; }
.proof-label { font-size: 12px; font-weight: 700; color: var(--ink); }
.verified-chip {
  font-size: 11px; font-weight: 700; color: var(--green-accent);
  background: #DCFCE7; padding: 2px 8px; border-radius: 999px;
  display: inline-flex; align-items: center; gap: 4px;
}
.proof-card p { font-size: 12.5px; color: var(--ink-muted); line-height: 1.45; }

.offer-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 22px;
  box-shadow: 0 20px 40px -15px rgba(17, 24, 39, 0.12);
  text-align: center;
  transition: box-shadow 0.3s ease;
}
.offer-card.highlight-pulse {
  box-shadow: 0 0 0 4px rgba(109, 74, 255, 0.22), 0 20px 40px -15px rgba(17, 24, 39, 0.16);
}
.offer-kicker {
  font-size: 12px; font-weight: 800; letter-spacing: 0.05em;
  text-transform: uppercase; color: #4F46E5; margin-bottom: 6px;
}
.upfront-price-pill {
  display: inline-flex; align-items: center; gap: 6px;
  background: #EEF2FF; color: #312E81; border: 1px solid #C7D2FE;
  font-size: 12px; font-weight: 800; padding: 5px 12px; border-radius: 999px; margin-bottom: 12px;
}

.funnel-progress { margin-bottom: 16px; text-align: left; }
.funnel-step-meta {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 12px; font-weight: 700; color: var(--ink-muted); margin-bottom: 6px;
}
.funnel-track { height: 6px; background: #E5E7EB; border-radius: 999px; overflow: hidden; }
.funnel-fill {
  height: 100%; background: linear-gradient(90deg, var(--purple-top), var(--purple-bottom));
  border-radius: 999px; transition: width 0.25s ease;
}

.funnel-stage { text-align: left; animation: fadeSlide 0.2s ease; }
@keyframes fadeSlide {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

.stage-title { font-size: 18.5px; font-weight: 800; margin-bottom: 4px; text-align: center; }
.stage-sub { font-size: 12.5px; color: var(--ink-muted); margin-bottom: 14px; text-align: center; }

.bundle-preview {
  background: linear-gradient(180deg, #F9FAFB 0%, #F3F4F6 100%);
  border: 1px solid var(--border); border-radius: var(--radius-md);
  padding: 10px; margin-bottom: 14px;
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; text-align: center;
}
.mini-deliverable {
  background: #fff; border: 1px solid var(--border); border-radius: 8px;
  padding: 8px 4px; font-size: 10.5px; font-weight: 700; color: var(--ink);
  display: flex; flex-direction: column; align-items: center; gap: 4px;
}
.mini-icon-box {
  width: 26px; height: 26px; border-radius: 7px; background: #EEF2FF; color: #4F46E5;
  display: flex; align-items: center; justify-content: center;
}

.field-group { display: flex; flex-direction: column; gap: 10px; }
.field-group label { font-size: 12px; font-weight: 700; color: var(--ink); display: block; margin-bottom: 4px; }
.field-group input {
  width: 100%; padding: 11px 13px; border: 1px solid #D1D5DB; border-radius: 10px;
  font-family: inherit; font-size: 14px; color: var(--ink); background: #FFFFFF; outline: none;
}
.field-group input:focus { border-color: #6D4AFF; box-shadow: 0 0 0 3px rgba(109, 74, 255, 0.12); }
.field-error { font-size: 11.5px; color: var(--red-accent); font-weight: 600; margin-top: 2px; }

.tile-section-label { font-size: 12px; font-weight: 700; color: var(--ink); margin-bottom: 6px; display: block; }
.tile-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 12px; }
.tile-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin-bottom: 12px; }
.choice-tile {
  border: 1.5px solid #E5E7EB; background: #F9FAFB; border-radius: 10px;
  padding: 9px 8px; font-family: inherit; font-size: 11.5px; font-weight: 600;
  color: var(--ink); cursor: pointer; display: flex; align-items: center; gap: 6px;
  text-align: left; line-height: 1.25; transition: all 0.15s ease;
}
.choice-tile:hover { border-color: #A5B4FC; background: #FFFFFF; }
.choice-tile.selected {
  border-color: #532FE8; background: #EEF2FF; color: #312E81; font-weight: 700;
  box-shadow: 0 0 0 2px rgba(83, 47, 232, 0.12);
}
.choice-tile svg { flex-shrink: 0; color: #4F46E5; }
.choice-tile.center { justify-content: center; text-align: center; flex-direction: column; gap: 2px; }
.choice-tile small { font-size: 10px; font-weight: 500; color: var(--ink-subtle); }

.stage-nav-row { display: flex; gap: 8px; align-items: center; margin-top: 6px; }
.back-btn {
  padding: 13px 12px; border: 1px solid #D1D5DB; background: #FFFFFF;
  color: var(--ink-muted); border-radius: 12px; font-family: inherit;
  font-size: 13px; font-weight: 700; cursor: pointer;
  display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0;
}
.back-btn:hover { background: #F9FAFB; color: var(--ink); }

.audit-preview-box {
  background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px;
  padding: 13px; margin-bottom: 12px;
}
.audit-preview-head {
  display: flex; justify-content: space-between; align-items: center; gap: 6px;
  font-size: 11.5px; font-weight: 800; color: #4F46E5; margin-bottom: 8px;
  text-transform: uppercase; letter-spacing: 0.03em; flex-wrap: wrap;
}
.audit-priority-pill {
  display: inline-flex; align-items: center; gap: 5px;
  background: #EEF2FF; color: #3730A3; font-size: 11.5px; font-weight: 700;
  padding: 4px 10px; border-radius: 8px; margin-bottom: 9px;
}
.audit-focus-list { list-style: none; display: flex; flex-direction: column; gap: 7px; }
.audit-focus-list li { font-size: 12.5px; color: var(--ink); display: flex; align-items: flex-start; gap: 7px; font-weight: 500; }
.audit-focus-list li svg { color: #16A34A; flex-shrink: 0; margin-top: 2px; }

.fee-summary-bar {
  background: #FFFFFF; border: 1px solid var(--border); border-radius: 10px;
  padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 12px; font-size: 13px; gap: 8px;
}
.fee-summary-bar strong { font-size: 17px; color: var(--ink); white-space: nowrap; }

.secondary-btn {
  width: 100%; margin-top: 8px; padding: 11px 12px; background: #FFFFFF;
  border: 1.5px solid #D1D5DB; border-radius: 10px; font-family: inherit;
  font-size: 12.5px; font-weight: 700; color: var(--ink); cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  text-align: center;
}
.secondary-btn:hover { background: #F9FAFB; border-color: #9CA3AF; }

.starter-route-box {
  background: #F9FAFB; border: 1px solid var(--border); border-radius: 12px;
  padding: 16px; margin-bottom: 12px; text-align: center;
}
.starter-route-box h4 { font-size: 15px; margin-bottom: 6px; }
.starter-route-box p { font-size: 12.5px; color: var(--ink-muted); }

.cta-btn {
  display: inline-flex; flex-direction: column; align-items: center; justify-content: center;
  width: 100%; padding: 13px 16px;
  background: linear-gradient(180deg, var(--purple-top) 0%, var(--purple-bottom) 100%);
  color: #FFFFFF; border: none; border-radius: 12px; font-family: inherit; cursor: pointer;
  box-shadow: 0 8px 20px -4px var(--purple-shadow), inset 0 1px 0 rgba(255,255,255,0.25);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.cta-btn:hover { transform: translateY(-1px); box-shadow: 0 12px 24px -4px var(--purple-shadow); }
.cta-btn:disabled { opacity: 0.7; cursor: wait; }
.cta-btn-main {
  font-size: 15px; font-weight: 800; letter-spacing: -0.01em;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  white-space: normal; text-align: center; line-height: 1.25;
}
.cta-btn-sub {
  font-size: 11px; font-weight: 500; opacity: 0.92; margin-top: 3px;
  white-space: normal; text-align: center; line-height: 1.3;
}

.form-consent { font-size: 11px; color: var(--ink-subtle); line-height: 1.4; margin-top: 8px; text-align: center; }
.form-consent button {
  background: none; border: none; color: var(--ink); text-decoration: underline;
  font-size: 11px; font-family: inherit; cursor: pointer; font-weight: 600;
}

.guarantee-box {
  margin-top: 14px; background: var(--amber-bg); border: 1.5px dashed var(--amber-border);
  border-radius: var(--radius-md); padding: 12px; display: flex; align-items: center; gap: 12px; text-align: left;
}
.gold-seal {
  width: 46px; height: 46px; flex-shrink: 0; border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #FDE047, #CA8A04);
  border: 2px solid #FEF08A; display: flex; align-items: center; justify-content: center;
  font-size: 8.5px; font-weight: 900; color: #422006; text-align: center; line-height: 1.05;
  box-shadow: 0 4px 10px rgba(202, 138, 4, 0.25);
}
.guarantee-box h4 { font-size: 12px; font-weight: 800; text-transform: uppercase; margin-bottom: 2px; }
.guarantee-box p { font-size: 11.5px; color: var(--ink-muted); line-height: 1.35; }
.payment-strip { margin-top: 10px; font-size: 11px; color: var(--ink-subtle); font-weight: 600; text-align: center; }

.industry-strip { padding: 8px 0 40px; text-align: center; }
.industry-strip p { font-size: 13px; font-weight: 600; color: var(--ink-muted); margin-bottom: 14px; }
.industry-pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.ind-pill {
  background: var(--surface); border: 1px solid var(--border); border-radius: 999px;
  padding: 8px 14px; font-size: 12.5px; font-weight: 600; color: var(--ink);
  box-shadow: 0 2px 6px rgba(0,0,0,0.03); display: inline-flex; align-items: center; gap: 6px;
}
.ind-pill svg { color: #4F46E5; }

.section-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: 24px;
  padding: 44px 34px; margin-bottom: 24px; box-shadow: var(--shadow-card); overflow: hidden;
}
.section-header { text-align: center; max-width: 740px; margin: 0 auto 28px; }
.section-header h2 { font-size: clamp(24px, 3.8vw, 38px); font-weight: 800; margin-bottom: 12px; }
.section-header p { font-size: 15px; color: var(--ink-muted); }
.red-word { color: var(--red-accent); }
.blue-mark { background: var(--blue-highlight); padding: 1px 8px; border-radius: 6px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }

.compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 24px; }
.compare-box { background: var(--surface-soft); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 22px; }
.compare-box.good { background: #FFFFFF; border: 1.5px solid #D1FAE5; box-shadow: 0 12px 30px -12px rgba(22, 163, 74, 0.14); }
.compare-box h3 { font-size: 17px; font-weight: 800; margin-bottom: 14px; }
.compare-list { list-style: none; display: flex; flex-direction: column; gap: 11px; }
.compare-list li { display: flex; align-items: flex-start; gap: 10px; font-size: 13.5px; color: var(--ink-muted); font-weight: 500; }
.icon-x, .icon-check {
  width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center; color: #fff; margin-top: 1px;
}
.icon-x { background: #EF4444; }
.icon-check { background: #16A34A; }

.bento-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }
.bento-card {
  background: #FAFAFA; border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 20px 16px; text-align: center; display: flex; flex-direction: column; justify-content: space-between;
}
.bento-card h3 { font-size: 15.5px; font-weight: 800; margin-bottom: 14px; line-height: 1.3; }
.bento-ui {
  background: #FFFFFF; border: 1px solid var(--border); border-radius: 12px;
  padding: 12px; text-align: left; box-shadow: 0 6px 16px rgba(0,0,0,0.04); font-size: 12px;
}
.ui-row {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 6px 8px; border-radius: 8px; background: #F9FAFB; margin-bottom: 6px; font-weight: 600; flex-wrap: wrap;
}
.ui-row:last-child { margin-bottom: 0; }
.badge-err {
  background: #FEE2E2; color: #DC2626; padding: 2px 7px; border-radius: 6px;
  font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;
}
.badge-ok {
  background: #DCFCE7; color: #16A34A; padding: 2px 7px; border-radius: 6px;
  font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;
}

.centered-cta-wrap { max-width: 440px; width: 100%; margin: 0 auto; text-align: center; }
.cta-footnote { font-size: 12px; color: var(--ink-muted); margin-top: 10px; line-height: 1.45; }
.cta-scarcity { margin-top: 8px; font-size: 12px; font-weight: 700; color: var(--ink); display: inline-flex; align-items: center; gap: 6px; }
.cta-scarcity::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #4F46E5; flex-shrink: 0; }

.steps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
.step-card {
  position: relative; overflow: hidden; border: 1px solid var(--border);
  border-radius: var(--radius-lg); padding: 20px 16px; background: #FFFFFF; text-align: center;
}
.step-card.glow-1 { background: radial-gradient(circle at 80% 90%, rgba(251, 191, 36, 0.16), transparent 60%), #fff; }
.step-card.glow-2 { background: radial-gradient(circle at 50% 85%, rgba(244, 114, 182, 0.16), transparent 60%), #fff; }
.step-card.glow-3 { background: radial-gradient(circle at 85% 85%, rgba(99, 102, 241, 0.16), transparent 60%), #fff; }
.step-tag {
  display: inline-block; font-size: 11px; font-weight: 700; color: var(--ink-muted);
  background: #F3F4F6; padding: 3px 10px; border-radius: 999px; margin-bottom: 10px;
}
.step-card h3 { font-size: 16.5px; font-weight: 800; margin-bottom: 8px; }
.step-card p { font-size: 13.5px; color: var(--ink-muted); }

.listen-box {
  background: radial-gradient(circle at 60% 50%, rgba(251, 146, 60, 0.16), rgba(99, 102, 241, 0.08) 50%, #F9FAFB 85%);
  border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px 18px; text-align: center;
}
.listen-box h3 { font-size: 21px; font-weight: 800; margin-bottom: 16px; }
.listen-pills { display: flex; flex-direction: column; align-items: center; gap: 10px; max-width: 620px; margin: 0 auto; }
.listen-pill {
  width: 100%; background: #FFFFFF; border: 1px solid var(--border); border-radius: 10px;
  padding: 12px 14px; font-size: 13.5px; font-weight: 600; color: var(--ink);
  box-shadow: 0 3px 10px rgba(0,0,0,0.03); display: flex; align-items: center; justify-content: flex-start; gap: 10px; text-align: left;
}
.listen-pill-icon {
  width: 24px; height: 24px; border-radius: 6px; background: #EEF2FF; color: #4F46E5;
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.timeline-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.day-col { border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 20px; background: #F9FAFB; }
.day-col.after { background: #FFFFFF; border-color: #C7D2FE; box-shadow: 0 12px 28px -12px rgba(79, 70, 229, 0.15); }
.day-col h3 { font-size: 16.5px; margin-bottom: 14px; display: flex; align-items: center; gap: 9px; }
.day-col-icon { width: 28px; height: 28px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.day-col-icon.before { background: #FEE2E2; color: #DC2626; }
.day-col-icon.after { background: #DCFCE7; color: #16A34A; }
.day-item { display: grid; grid-template-columns: 74px 1fr; gap: 10px; padding: 9px 0; border-bottom: 1px solid #E5E7EB; font-size: 13px; }
.day-item:last-child { border-bottom: none; }
.day-time { font-weight: 800; color: var(--ink); font-size: 12px; }

.dark-band {
  background: #0F172A; color: #F8FAFC; border-radius: 24px;
  padding: 48px 34px; margin-bottom: 24px; box-shadow: var(--shadow-card); overflow: hidden;
}
.dark-band .section-header h2 { color: #FFFFFF; }
.dark-band .section-header p { color: #94A3B8; }
.tiers-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 8px; }
.tier-card { background: #1E293B; border: 1px solid #334155; border-radius: var(--radius-lg); padding: 24px 20px; }
.tier-card.grow { background: linear-gradient(160deg, #1E1B4B 0%, #1E293B 100%); border-color: #6366F1; }
.tier-badge {
  display: inline-block; font-size: 11px; font-weight: 800; text-transform: uppercase;
  letter-spacing: 0.05em; padding: 4px 10px; border-radius: 999px;
  background: rgba(255,255,255,0.1); color: #E2E8F0; margin-bottom: 10px;
}
.tier-card.grow .tier-badge { background: #4F46E5; color: #FFFFFF; }
.tier-card h3 { color: #FFFFFF; font-size: 20px; margin-bottom: 8px; }
.tier-card > p { color: #CBD5E1; font-size: 13.5px; margin-bottom: 16px; }
.tier-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
.tier-list li { font-size: 13.5px; color: #E2E8F0; display: flex; gap: 9px; align-items: flex-start; }
.tier-list li svg { color: #4ADE80; flex-shrink: 0; margin-top: 2px; }

.stack-grid { display: grid; grid-template-columns: 0.95fr 1.05fr; gap: 26px; align-items: center; }
.stack-visual {
  background: linear-gradient(180deg, #F9FAFB 0%, #EFF6FF 100%);
  border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 24px 16px; text-align: center; width: 100%;
}
.stack-shelf { display: flex; justify-content: center; align-items: flex-end; gap: 8px; margin-bottom: 14px; width: 100%; }
.stack-doc {
  background: #FFFFFF; border: 1px solid var(--border); border-radius: 10px;
  padding: 12px 6px; flex: 1 1 0; min-width: 0; max-width: 120px;
  box-shadow: 0 12px 24px rgba(0,0,0,0.08); font-size: 10.5px; font-weight: 800;
  display: flex; flex-direction: column; align-items: center; gap: 6px; line-height: 1.25; word-break: break-word;
}
.stack-doc svg { color: #4F46E5; flex-shrink: 0; }
.stack-doc.center {
  flex: 1.15 1 0; max-width: 138px; padding: 18px 6px;
  background: linear-gradient(180deg, #1E293B, #0F172A); color: #FFFFFF; transform: translateY(-6px);
}
.stack-doc.center svg { color: #FBBF24; }
.stack-checklist { list-style: none; display: flex; flex-direction: column; gap: 11px; margin-bottom: 20px; }
.stack-checklist li { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: var(--ink); font-weight: 500; }

.faq-list { max-width: 740px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
.faq-item { border: 1px solid var(--border); border-radius: var(--radius-md); background: #F9FAFB; overflow: hidden; }
.faq-q {
  width: 100%; background: none; border: none; padding: 15px 16px; text-align: left;
  font-family: inherit; font-size: 14.5px; font-weight: 700; color: var(--ink);
  display: flex; justify-content: space-between; align-items: center; gap: 10px; cursor: pointer;
}
.faq-a { padding: 0 16px 15px; font-size: 13.5px; color: var(--ink-muted); line-height: 1.55; }
.faq-plus { transition: transform 0.2s; display: inline-flex; flex-shrink: 0; }
.faq-item.open .faq-plus { transform: rotate(45deg); }

footer { text-align: center; padding: 20px 0 48px; font-size: 13px; color: var(--ink-subtle); line-height: 1.65; }
.footer-links { margin-top: 10px; display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; }
.footer-links button {
  background: none; border: none; color: var(--ink-muted); font-family: inherit;
  font-size: 12.5px; font-weight: 600; text-decoration: underline; cursor: pointer;
}
.footer-disclaimer { max-width: 700px; margin: 12px auto 0; font-size: 11.5px; color: #9CA3AF; }

.modal-backdrop {
  position: fixed; inset: 0; background: rgba(17, 24, 39, 0.6);
  display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 1000;
}
.modal-box {
  background: #FFFFFF; border-radius: 16px; max-width: 580px; width: 100%;
  max-height: 80vh; overflow-y: auto; padding: 24px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); text-align: left;
}
.modal-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid var(--border);
}
.modal-close {
  background: #F3F4F6; border: none; border-radius: 8px; width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.modal-body p { font-size: 13.5px; color: var(--ink-muted); margin-bottom: 10px; }

@media (max-width: 860px) {
  .hero-grid, .compare-grid, .bento-3, .steps-grid, .timeline-grid, .tiers-grid, .stack-grid {
    grid-template-columns: 1fr;
  }
  .section-card, .dark-band { padding: 28px 18px; border-radius: 20px; }
}
@media (max-width: 580px) {
  .container { padding: 0 14px; }
  .nav-bar { padding: 10px 14px; gap: 8px; }
  .brand { font-size: 16px; }
  .avatar-circle { width: 22px; height: 22px; margin-left: -7px; }
  .avatar-circle.badge-blue { font-size: 8.5px; }
  .nav-trust-text { font-size: 11.5px; }
  .hero { padding: 20px 0 34px; }
  .hero-sub { font-size: 15px; margin-bottom: 22px; }
  .offer-card { padding: 18px 14px; }
  .section-card, .dark-band { padding: 24px 15px; border-radius: 18px; }
  .stack-visual { padding: 18px 10px; }
  .stack-shelf { gap: 6px; }
  .stack-doc { padding: 10px 4px; font-size: 10px; }
  .stack-doc.center { padding: 14px 4px; font-size: 10px; }
  .stack-checklist li { font-size: 13.5px; }
  .cta-btn { padding: 12px 12px; }
  .cta-btn-main { font-size: 14px; }
  .tile-grid-3 { gap: 5px; }
  .tile-grid-3 .choice-tile { padding: 9px 4px; font-size: 11px; }
}
@media (max-width: 400px) {
  .nav-bar { flex-wrap: wrap; justify-content: center; text-align: center; }
}
@media (max-width: 360px) {
  .tile-grid-2 { grid-template-columns: 1fr; }
}
EOF

cat << 'EOF' > src/components/AuditFunnel.tsx
"use client";

import { useState } from "react";
import {
  Search,
  BarChart3,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  ShoppingCart,
  Fuel,
  Utensils,
  Pill,
  Truck,
  Building2,
  CreditCard,
  Boxes,
  TrendingDown,
  Globe,
  Target,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";

type ModalType = "privacy" | "terms" | "refund";

const INDUSTRY_CHECKS: Record<string, string[]> = {
  "Retail / Supermarket": [
    "Official account and POS whitelisting with daily auto-reconciliation",
    "Customer-facing receipts reading 'Pay only to official business account'",
    "App-triggered surprise stock counts with photo evidence and shift logs",
  ],
  "Filling Station / Energy": [
    "Photo-verified opening and closing pump meter readings",
    "Litres sold vs. tank dips vs. daily cash banking checks",
    "Expected vs. actual lodgement tracking and short-remittance alerts",
  ],
  "Hotel / Restaurant / Lounge": [
    "Rooms sold vs. occupancy vs. revenue and kitchen ingredient tracking",
    "Checks for side-stocking, diesel/utility anomalies, and complimentary tabs",
    "Official account whitelisting and anonymous tip line for staff or guests",
  ],
  "Pharmacy / Clinic": [
    "Dispensary vs. front-counter stock logs and surprise photo counts",
    "HMO, POS, and transfer settlement matching against official accounts",
    "Individual staff logins, shift handovers, and margin-per-product visibility",
  ],
  "Agro / Farm / Logistics": [
    "Farm stock logs (birds, feed, eggs) or trip logs vs. fuel spend",
    "Delivery photo and GPS confirmation with cash-on-delivery matching",
    "Procurement price benchmarking across suppliers and anonymous tip line",
  ],
  "Multi-Business Group": [
    "One unified 5-minute daily WhatsApp brief across all 2 to 5 businesses",
    "Cross-branch margin tracking, procurement approvals, and price benchmarks",
    "2026 tax-threshold alerts (₦100m), SOP permissions, and weekly sign-offs",
  ],
};

function trackPixel(eventName: string, payload: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const win = window as unknown as {
    ttq?: { track: (e: string, p: Record<string, unknown>) => void };
    fbq?: (t: string, e: string, p: Record<string, unknown>) => void;
  };
  win.ttq?.track(eventName, payload);
  win.fbq?.("trackCustom", eventName, payload);
}

export default function AuditFunnel({
  onOpenLegal,
}: {
  onOpenLegal: (type: ModalType) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
  const [phone, setPhone] = useState("");
  const [stage1Error, setStage1Error] = useState("");

  const [industry, setIndustry] = useState("");
  const [scale, setScale] = useState("");
  const [scaleQualified, setScaleQualified] = useState(false);
  const [branches, setBranches] = useState("");
  const [problem, setProblem] = useState("");
  const [urgency, setUrgency] = useState("");
  const [seriousness, setSeriousness] = useState("");
  const [stage2Error, setStage2Error] = useState("");

  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348000000000";
  const paystackUrl = process.env.NEXT_PUBLIC_PAYSTACK_URL || "";

  const isQualified =
    scaleQualified ||
    (branches !== "" && branches !== "1 Location") ||
    industry === "Multi-Business Group";

  const stepMeta = {
    1: { label: "Step 1 of 3: Your Details", pct: "33%" },
    2: { label: "Step 2 of 3: Sector & Risks", pct: "66%" },
    3: { label: "Step 3 of 3: Your Audit Playbook", pct: "100%" },
  }[step];

  async function handleStage1Next() {
    if (!name.trim() || !biz.trim() || !phone.trim()) {
      setStage1Error(
        "Please fill in your name, business name, and WhatsApp number to continue."
      );
      return;
    }
    setStage1Error("");
    setSubmitting(true);

    const params = new URLSearchParams(window.location.search);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name,
          business_name: biz,
          whatsapp_number: phone,
          utm_source: params.get("utm_source"),
          utm_medium: params.get("utm_medium"),
          utm_campaign: params.get("utm_campaign"),
        }),
      });
      const json = await res.json();
      if (json.id) setLeadId(json.id);
    } catch {
      // Proceed even if network hiccup
    } finally {
      setSubmitting(false);
    }

    trackPixel("SubmitForm", { step: 1 });
    setStep(2);
  }

  async function handleStage2Next() {
    if (!industry || !scale || !branches || !problem || !urgency) {
      setStage2Error(
        "Please complete all 4 selections above to generate your audit playbook."
      );
      return;
    }
    setStage2Error("");
    setSubmitting(true);

    const qualifiedNow =
      scaleQualified ||
      branches !== "1 Location" ||
      industry === "Multi-Business Group";

    try {
      if (leadId) {
        await fetch("/api/leads", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: leadId,
            sector: industry,
            team_scale: scale,
            branches,
            primary_challenge: problem,
            urgency_timeline: urgency,
            seriousness_tier: seriousness,
            is_qualified: qualifiedNow,
            status: qualifiedNow ? "qualified_stage3" : "starter_routed",
          }),
        });
      }
    } catch {
      // Fail gracefully
    } finally {
      setSubmitting(false);
    }

    if (qualifiedNow) {
      trackPixel("CompleteRegistration", {
        industry,
        scale,
        problem,
        urgency,
      });
    } else {
      trackPixel("StarterLead", { scale, problem });
    }

    setStep(3);
  }

  function buildWhatsAppUrl(prefix: string) {
    const msg = `${prefix}\n\nName: ${name}\nBusiness & City: ${biz}\nWhatsApp: ${phone}\nSector: ${industry}\nTeam Scale: ${scale}\nBranches: ${branches}\nMain Challenge: ${problem}\nTimeline: ${urgency}`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  async function handlePayClick() {
    trackPixel("InitiateCheckout", { value: 29999, currency: "NGN" });
    if (leadId) {
      fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, status: "payment_initiated" }),
      }).catch(() => {});
    }

    if (paystackUrl.trim()) {
      window.open(paystackUrl.trim(), "_blank");
    } else {
      window.open(
        buildWhatsAppUrl(
          "AUDIT BOOKING (₦29,999): Hi Richard & team, I completed the 3-step assessment and I am ready to book my December Leakage Audit."
        ),
        "_blank"
      );
    }
  }

  const checklist =
    INDUSTRY_CHECKS[industry] || INDUSTRY_CHECKS["Retail / Supermarket"];

  return (
    <div className="offer-card" id="audit-form-card">
      <div className="offer-kicker">The December Leakage Audit</div>
      <div className="upfront-price-pill">
        Audit Fee: ₦29,999 (NGN) • 100% Credited To Setup
      </div>

      <div className="funnel-progress">
        <div className="funnel-step-meta">
          <span>{stepMeta.label}</span>
          <span>{stepMeta.pct}</span>
        </div>
        <div className="funnel-track">
          <div className="funnel-fill" style={{ width: stepMeta.pct }} />
        </div>
      </div>

      {step === 1 && (
        <div className="funnel-stage">
          <div className="bundle-preview">
            <div className="mini-deliverable">
              <span className="mini-icon-box">
                <Search size={15} />
              </span>
              Scheme Audit
            </div>
            <div className="mini-deliverable">
              <span className="mini-icon-box">
                <BarChart3 size={15} />
              </span>
              Margin Check
            </div>
            <div className="mini-deliverable">
              <span className="mini-icon-box">
                <FileCheck2 size={15} />
              </span>
              Control Playbook
            </div>
          </div>

          <h3 className="stage-title">Diagnose Your Gaps &amp; Check Availability</h3>
          <p className="stage-sub">
            Enter your details to pinpoint your sector risks and check December
            cohort availability.
          </p>

          <div className="field-group">
            <div>
              <label htmlFor="leadName">Full Name</label>
              <input
                id="leadName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chinedu Okafor"
              />
            </div>
            <div>
              <label htmlFor="leadBiz">Business Name &amp; City</label>
              <input
                id="leadBiz"
                type="text"
                value={biz}
                onChange={(e) => setBiz(e.target.value)}
                placeholder="e.g. PrimeMart Superstore, Lagos"
              />
            </div>
            <div>
              <label htmlFor="leadPhone">WhatsApp Number</label>
              <input
                id="leadPhone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0803 123 4567"
              />
            </div>
            {stage1Error && <div className="field-error">{stage1Error}</div>}

            <button
              type="button"
              className="cta-btn"
              onClick={handleStage1Next}
              disabled={submitting}
            >
              <span className="cta-btn-main">
                {submitting ? "Saving..." : "Next: Select Sector & Bottlenecks"}{" "}
                <ArrowRight size={16} />
              </span>
              <span className="cta-btn-sub">Takes 20 seconds • Step 1 of 3</span>
            </button>
          </div>

          <p className="form-consent">
            By continuing, you agree to our{" "}
            <button type="button" onClick={() => onOpenLegal("privacy")}>
              Privacy Policy
            </button>{" "}
            &amp;{" "}
            <button type="button" onClick={() => onOpenLegal("terms")}>
              Terms
            </button>
            .
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="funnel-stage">
          <h3 className="stage-title">Pinpoint Your Risks &amp; Priority</h3>
          <p className="stage-sub">
            Select your sector profile so we load the right audit playbook.
          </p>

          <span className="tile-section-label">1. Sector</span>
          <div className="tile-grid-2">
            {[
              { val: "Retail / Supermarket", label: "Retail / Mart", Icon: ShoppingCart },
              { val: "Filling Station / Energy", label: "Filling Station", Icon: Fuel },
              { val: "Hotel / Restaurant / Lounge", label: "Hotel / Lounge", Icon: Utensils },
              { val: "Pharmacy / Clinic", label: "Pharmacy / Clinic", Icon: Pill },
              { val: "Agro / Farm / Logistics", label: "Farm / Logistics", Icon: Truck },
              { val: "Multi-Business Group", label: "Multi-Business", Icon: Building2 },
            ].map(({ val, label, Icon }) => (
              <button
                key={val}
                type="button"
                className={`choice-tile ${industry === val ? "selected" : ""}`}
                onClick={() => {
                  setIndustry(val);
                  setStage2Error("");
                }}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          <span className="tile-section-label">2. Operational scale &amp; outlets</span>
          <div className="tile-grid-3">
            {[
              { val: "1 to 4 Staff (Starter)", main: "1 to 4 Staff", sub: "Starter", q: false },
              { val: "5 to 15 Staff (High-Volume)", main: "5 to 15 Staff", sub: "High-Volume", q: true },
              { val: "15+ Staff (Multi-Shift)", main: "15+ Staff", sub: "Multi-Shift", q: true },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                className={`choice-tile center ${scale === item.val ? "selected" : ""}`}
                onClick={() => {
                  setScale(item.val);
                  setScaleQualified(item.q);
                  setStage2Error("");
                }}
              >
                <span>{item.main}</span>
                <small>{item.sub}</small>
              </button>
            ))}
          </div>

          <div className="tile-grid-3">
            {["1 Location", "2 to 3 Locations", "4+ Locations"].map((val) => (
              <button
                key={val}
                type="button"
                className={`choice-tile center ${branches === val ? "selected" : ""}`}
                onClick={() => {
                  setBranches(val);
                  setStage2Error("");
                }}
              >
                {val.replace("Locations", "Branches").replace("Location", "Branch")}
              </button>
            ))}
          </div>

          <span className="tile-section-label">
            3. Top operational challenge right now?
          </span>
          <div className="tile-grid-2">
            {[
              { val: "POS down & transfer diversion", label: "Transfer diversion", Icon: CreditCard },
              { val: "Unbanked cash & stock walking out", label: "Cash or stock gaps", Icon: Boxes },
              { val: "Revenue up, profit shrinking", label: "Shrinking margins", Icon: TrendingDown },
              { val: "Overseeing outlets from afar", label: "Remote oversight", Icon: Globe },
            ].map(({ val, label, Icon }) => (
              <button
                key={val}
                type="button"
                className={`choice-tile ${problem === val ? "selected" : ""}`}
                onClick={() => {
                  setProblem(val);
                  setStage2Error("");
                }}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          <span className="tile-section-label">
            4. How soon do you want controls in place?
          </span>
          <div className="tile-grid-3">
            {[
              { val: "Immediately (This December)", label: "This Dec (Urgent)", tier: "high" },
              { val: "Within 30 days", label: "Next 30 Days", tier: "medium" },
              { val: "Just exploring options", label: "Just Exploring", tier: "low" },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                className={`choice-tile center ${urgency === item.val ? "selected" : ""}`}
                onClick={() => {
                  setUrgency(item.val);
                  setSeriousness(item.tier);
                  setStage2Error("");
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {stage2Error && <div className="field-error">{stage2Error}</div>}

          <div className="stage-nav-row">
            <button type="button" className="back-btn" onClick={() => setStep(1)}>
              <ArrowLeft size={14} /> Back
            </button>
            <button
              type="button"
              className="cta-btn"
              onClick={handleStage2Next}
              disabled={submitting}
              style={{ flex: 1 }}
            >
              <span className="cta-btn-main">
                {submitting ? "Generating..." : "Reveal My Audit Playbook"}{" "}
                <ArrowRight size={16} />
              </span>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="funnel-stage">
          {isQualified ? (
            <div>
              <h3 className="stage-title">
                {seriousness === "low"
                  ? "Your Audit Summary & Options"
                  : "Your Sector Audit Playbook"}
              </h3>
              <p className="stage-sub">
                Prepared for {biz} ({scale} • {branches})
              </p>

              <div className="audit-preview-box">
                <div className="audit-preview-head">
                  <span>{industry} Playbook</span>
                  <span>Step 3 of 3</span>
                </div>
                <div className="audit-priority-pill">
                  <Target size={13} />
                  <span>
                    Top Priority: {problem} • {urgency}
                  </span>
                </div>
                <ul className="audit-focus-list">
                  {checklist.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="fee-summary-bar">
                <div>
                  <div style={{ fontWeight: 700, color: "var(--ink)" }}>
                    December Audit Fee
                  </div>
                  <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>
                    100% credited to setup if you proceed
                  </div>
                </div>
                <strong>₦29,999</strong>
              </div>

              <button type="button" className="cta-btn" onClick={handlePayClick}>
                <span className="cta-btn-main">
                  Proceed To Book &amp; Pay (₦29,999) <ArrowRight size={16} />
                </span>
                <span className="cta-btn-sub">
                  {seriousness === "low"
                    ? "Book now when ready, or ask questions on WhatsApp below"
                    : "Priority December slot + WhatsApp onboarding"}
                </span>
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  trackPixel("Contact", { stage: 3, seriousness });
                  window.open(
                    buildWhatsAppUrl(
                      "AUDIT ENQUIRY: Hi Richard & team, I completed the 3-step assessment and have a quick question before booking:"
                    ),
                    "_blank"
                  );
                }}
              >
                <MessageCircle size={15} />
                <span>
                  {seriousness === "low"
                    ? "Still exploring? Ask Richard a question on WhatsApp"
                    : "Have a question? Confirm via WhatsApp first"}
                </span>
              </button>
            </div>
          ) : (
            <div>
              <h3 className="stage-title">Recommended Next Step</h3>
              <p className="stage-sub">
                Thanks for sharing your operational priorities.
              </p>

              <div className="starter-route-box">
                <h4>Built For Multi-Shift &amp; Multi-Branch Operations</h4>
                <p>
                  Our hands-on December Leakage Audit (6 spots) is designed
                  primarily for busy multi-staff or multi-branch operators. For
                  smaller single-location teams, chat with us on WhatsApp to
                  confirm fit or join our January starter cohort.
                </p>
              </div>

              <button
                type="button"
                className="cta-btn"
                onClick={() => {
                  trackPixel("Contact", { stage: "starter" });
                  window.open(
                    buildWhatsAppUrl(
                      "STARTER WAITLIST: Hi Richard & team, here are my business details for lighter options or the January starter cohort:"
                    ),
                    "_blank"
                  );
                }}
              >
                <span className="cta-btn-main">
                  Chat With Our Team On WhatsApp <MessageCircle size={16} />
                </span>
                <span className="cta-btn-sub">
                  Confirm fit or request January starter options
                </span>
              </button>
            </div>
          )}

          <div className="stage-nav-row" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="back-btn"
              onClick={() => setStep(2)}
              style={{ width: "100%", justifyContent: "center" }}
            >
              <ArrowLeft size={14} /> Edit Answers
            </button>
          </div>

          <p className="form-consent">
            Proceeding opens your selected checkout or WhatsApp thread under our{" "}
            <button type="button" onClick={() => onOpenLegal("terms")}>
              Terms
            </button>
            .
          </p>
        </div>
      )}

      <div className="guarantee-box">
        <div className="gold-seal">
          AUDIT
          <br />
          REFUND
          <br />
          POLICY
        </div>
        <div>
          <h4>Conditional Audit Refund Policy</h4>
          <p>
            If our audit does not identify actionable operational gaps worth at
            least the ₦29,999 fee, you may request a full refund under our Audit
            Terms.
          </p>
        </div>
      </div>
      <div className="payment-strip">
        WhatsApp Onboarding • Bank Transfer • Paystack
      </div>
    </div>
  );
}
EOF

cat << 'EOF' > src/components/LandingInteractive.tsx
"use client";

import { useState } from "react";
import {
  User,
  Video,
  BookOpen,
  Building2,
  Globe,
  Briefcase,
  Users,
  X,
  Check,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Layers,
  Plane,
  AlertCircle,
  ScanSearch,
  Plus,
} from "lucide-react";
import AuditFunnel from "./AuditFunnel";

type ModalType = "privacy" | "terms" | "refund" | null;

const FAQS = [
  {
    q: "I pay salaries on time and treat my staff like family. Do I still need this?",
    a: "Yes. Research across Nigerian businesses shows salary is rarely the root cause of leakage. Missing controls and the owner's absence are. Replacing personal trust with clear systems protects both your capital and your relationship with honest staff.",
  },
  {
    q: "My business runs mostly on cash and paper books today. Will this work?",
    a: "Yes. OwnerSight does not assume you already have clean accounting software. Data can be captured through simple WhatsApp entries, photos of daily sales books, and official bank or POS feeds.",
  },
  {
    q: "Won't strict monitoring make good staff feel distrusted and quit?",
    a: "Pure surveillance breeds resentment, so OwnerSight is built to make honest staff shine. Individual logins, clean shift handovers, and performance recognition ensure your reliable workers get clear credit instead of being lumped into suspicion.",
  },
  {
    q: "How does this help with the 2026 Nigeria tax reforms and bank loans?",
    a: "Under the 2026 Tax Act, small companies under ₦100m turnover qualify for key exemptions only when records support the claim. OwnerSight organizes daily numbers, tracks turnover thresholds, and exports clean statements for your accountant or lender.",
  },
  {
    q: "Why is there a ₦29,999 fee and a 6-business limit in December?",
    a: "Our team conducts every audit hands-on across your records and sector risks, so December intake is capped at 6 businesses. The ₦29,999 fee is 100% credited toward setup if you proceed, and covered by our Conditional Audit Refund Policy.",
  },
];

export default function LandingInteractive({
  spotsRemaining,
  cohortLabel,
  cutoffText,
}: {
  spotsRemaining: number;
  cohortLabel: string;
  cutoffText: string;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [legalModal, setLegalModal] = useState<ModalType>(null);

  const youtubeId = process.env.NEXT_PUBLIC_YOUTUBE_VIDEO_ID || "";
  const displayPhone =
    process.env.NEXT_PUBLIC_DISPLAY_PHONE || "+234 800 000 0000";
  const businessAddress =
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ||
    "14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria";

  return (
    <>
      <div className="urgency-strip">
        <span className="dot" />
        <span>
          <strong>{cohortLabel}:</strong> Hands-on leakage audits are open for
          up to {spotsRemaining} businesses until {cutoffText}.
        </span>
      </div>

      <div className="container">
        <div className="nav-wrap">
          <nav className="nav-bar" aria-label="Primary navigation">
            <a href="#" className="brand">
              <span>
                <span style={{ color: "#111827" }}>owner</span>
                <span className="brand-accent-o">
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <circle
                      cx="10"
                      cy="10"
                      r="7"
                      stroke="#E11D48"
                      strokeWidth="2.6"
                    />
                    <circle cx="10" cy="10" r="2.2" fill="#E11D48" />
                  </svg>
                </span>
                <span style={{ color: "#111827" }}>sight</span>
              </span>
            </a>

            <div className="nav-avatars-group">
              <div className="avatar-stack" aria-hidden="true">
                <span className="avatar-circle c1">
                  <User size={13} />
                </span>
                <span className="avatar-circle c2">
                  <User size={13} />
                </span>
                <span className="avatar-circle c3">
                  <User size={13} />
                </span>
                <span className="avatar-circle c4">
                  <User size={13} />
                </span>
                <span className="avatar-circle badge-blue">95+</span>
              </div>
              <span className="nav-trust-text">Trusted by 95+ businesses</span>
            </div>
          </nav>
        </div>

        <section className="hero">
          <h1>
            Trust is not a control system. See your business in numbers before
            money slips away.
          </h1>
          <p className="hero-sub">
            An independent oversight layer for owners who run multiple
            businesses, work a 9 to 5, or live abroad. Spot payment diversions,
            track real branch margins, and verify stock without standing behind
            the counter.
          </p>

          <div className="hero-grid">
            <div>
              <div className="vsl-box">
                {youtubeId.trim() ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId.trim()}?rel=0`}
                    title="OwnerSight Walkthrough"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="vsl-placeholder-content">
                    <span className="vsl-badge-pill">
                      <Video size={14} /> 60-Second System Walkthrough
                    </span>
                    <h3>See How Daily Oversight &amp; Stock Controls Work</h3>
                    <p>
                      Set NEXT_PUBLIC_YOUTUBE_VIDEO_ID in .env.local to embed
                      your live video.
                    </p>
                  </div>
                )}
              </div>

              <div className="dark-promo-banner">
                <div className="shield-mini">
                  DEC
                  <br />
                  COHORT
                  <br />6 MAX
                </div>
                <div>
                  <span className="promo-tag">
                    December Leakage Audit: Limited Intake
                  </span>
                  <h3>
                    Limited To {spotsRemaining} Businesses For Our December
                    Cohort
                  </h3>
                  <p>
                    Audit fee (₦29,999) is 100% credited toward setup if you
                    choose to move forward.
                  </p>
                </div>
              </div>

              <div className="proof-card">
                <div className="proof-stat-box">
                  <span>55%</span>
                  <small>ACFE 2026</small>
                </div>
                <div>
                  <div className="proof-meta">
                    <span className="proof-label">
                      Evidence From ACFE Occupational Fraud 2026
                    </span>
                    <span className="verified-chip">
                      <BookOpen size={13} /> 2026 Global Study
                    </span>
                  </div>
                  <p>
                    Lack of controls and missing management review account for
                    roughly 70% of internal losses. Management review cuts median
                    losses by 55%, proactive monitoring by 53%, and surprise
                    counts by 50%. Catching gaps within 6 months avoids years of
                    compounding losses.
                  </p>
                </div>
              </div>
            </div>

            <AuditFunnel onOpenLegal={(type) => setLegalModal(type)} />
          </div>
        </section>

        <section className="industry-strip">
          <p>
            Built Specifically For Owners Who Cannot Stand At Every Counter
            Every Day
          </p>
          <div className="industry-pills">
            <span className="ind-pill">
              <Building2 size={15} /> Multi-Business Owners (2 to 5 Outlets)
            </span>
            <span className="ind-pill">
              <Globe size={15} /> Diaspora &amp; Absentee Investors
            </span>
            <span className="ind-pill">
              <Briefcase size={15} /> 9 to 5 Professionals With A Side Business
            </span>
            <span className="ind-pill">
              <Users size={15} /> Growing SME Founders (10 to 50 Staff)
            </span>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>
              <span className="red-word">
                Storefront apps, CCTV, and monthly accountants
              </span>{" "}
              leave dangerous blind spots
            </h2>
            <p>
              Tools built for selling help staff take orders, not verify what
              actually hit your bank. OwnerSight is not another storefront POS.
              It is the independent oversight layer sitting above your
              operations.
            </p>
          </div>

          <div className="compare-grid">
            <div className="compare-box">
              <h3>Workarounds Owners Already Pay For</h3>
              <ul className="compare-list">
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Storefront and POS apps focus on checkout, not independent
                  bank reconciliation
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  CCTV cameras only show video clips after stock or cash has
                  already left
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Monthly visiting accountants review last month&apos;s errors
                  weeks too late
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Asking relatives to spy on staff creates tension, bias, and
                  partial reports
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  WhatsApp groups filled with daily sales-book photos still
                  require manual adding
                </li>
              </ul>
            </div>

            <div className="compare-box good">
              <h3>The OwnerSight Oversight Layer</h3>
              <ul className="compare-list">
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Sits above operations across 2 to 5 businesses in different
                  sectors on one system
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Reconciles recorded sales against official bank and POS
                  inflows every day
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Flags anomalies by individual staff member and shift before
                  losses compound
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Triggers surprise photo stock counts and gives honest staff
                  fair credit
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Delivers one clear 5-minute brief per business without
                  interrupting your day
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>
              Three hidden gaps quietly{" "}
              <span className="blue-mark">
                eating into Nigerian business margins
              </span>
            </h2>
            <p>
              Research across Nigerian SMEs shows the real damage happens when
              missing records, payment diversions, and unmonitored costs go
              unnoticed for months.
            </p>
          </div>

          <div className="bento-3">
            <div className="bento-card">
              <h3>
                Stop &quot;POS is down&quot; diversions &amp; look-alike account
                tricks
              </h3>
              <div className="bento-ui">
                <div className="ui-row">
                  <span>Official Account</span>
                  <span className="badge-ok">
                    <Check size={11} /> Whitelisted
                  </span>
                </div>
                <div className="ui-row">
                  <span>&quot;POS Down&quot; Logged</span>
                  <span className="badge-err">
                    <AlertTriangle size={11} /> Owner Alerted
                  </span>
                </div>
                <div className="ui-row">
                  <span>Receipt Rule</span>
                  <span>Pay Official Acct Only</span>
                </div>
              </div>
            </div>

            <div className="bento-card">
              <h3>See real branch margins instead of guessing in your head</h3>
              <div className="bento-ui">
                <div className="ui-row">
                  <span>Branch B Sales vs Costs</span>
                  <span className="badge-err">Margin Drop</span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#4B5563",
                    marginTop: 6,
                    lineHeight: 1.4,
                  }}
                >
                  Moniepoint 2025: 1 in 4 informal businesses keep no records,
                  and 80% faced rising costs while fewer than half grew profit.
                </div>
              </div>
            </div>

            <div className="bento-card">
              <h3>
                Keep clean records to protect 2026 small-company exemptions
              </h3>
              <div className="bento-ui">
                <div className="ui-row">
                  <span>2026 Turnover Limit</span>
                  <span className="badge-ok">₦100m Tracked</span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#4B5563",
                    marginTop: 6,
                    lineHeight: 1.4,
                  }}
                >
                  Under the 2026 Tax Act, clean records support small-company
                  status, avoid presumptive tax, and unlock lender statements.
                </div>
              </div>
            </div>
          </div>

          <div className="centered-cta-wrap">
            <a href="#audit-form-card" className="cta-btn">
              <span className="cta-btn-main">
                Diagnose Your Gaps &amp; Book Audit (₦29,999)
              </span>
            </a>
            <p className="cta-footnote">
              Backed by our Conditional Audit Refund Policy under our Terms of
              Service.
            </p>
            <div className="cta-scarcity">
              December Cohort Limited To {spotsRemaining} Businesses
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>
              Built for real Nigerian operations, even on cash and paper books
            </h2>
            <p>
              You do not need clean software before starting. We capture data
              the simplest way, install proven controls, and keep your honest
              staff proud.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card glow-1">
              <span className="step-tag">Step #1: Capture</span>
              <h3>Simple Daily Data Capture</h3>
              <p>
                Works even if your team tracks sales on paper today. Capture
                numbers via WhatsApp entries, daily sales-book photos, and
                official bank or POS feeds.
              </p>
            </div>
            <div className="step-card glow-2">
              <span className="step-tag">Step #2: Control</span>
              <h3>Proven Loss-Cutting Stack</h3>
              <p>
                We set up daily reconciliation, app-triggered surprise stock
                counts with photo proof, procurement price checks, and an
                anonymous tip line.
              </p>
            </div>
            <div className="step-card glow-3">
              <span className="step-tag">Step #3: Fairness</span>
              <h3>Make Honest Staff Shine</h3>
              <p>
                Pure surveillance drives good workers away. Individual logins,
                clean shift handovers, and performance recognition protect your
                best people.
              </p>
            </div>
          </div>

          <div className="listen-box">
            <h3>Why prevention beats chasing recovery after the fact:</h3>
            <div className="listen-pills">
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <ShieldAlert size={14} />
                </span>
                Recovery through slow courts and legal disputes costs far more
                than catching gaps within weeks
              </div>
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <Layers size={14} />
                </span>
                Documented SOPs and role permissions break founder dependency so
                the business can outlive you
              </div>
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <Plane size={14} />
                </span>
                Run every business you own on one consistent oversight system,
                whether in Nigeria or abroad
              </div>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>Manual trust and memory vs. structured daily oversight</h2>
            <p>
              How OwnerSight catches payment diversion, hidden side-stock, and
              procurement markups across a normal business day.
            </p>
          </div>

          <div className="timeline-grid">
            <div className="day-col">
              <h3>
                <span className="day-col-icon before">
                  <AlertCircle size={16} />
                </span>{" "}
                Running On Trust &amp; Workarounds
              </h3>
              <div className="day-item">
                <span className="day-time">Opening</span>
                <span>
                  Meter, pump, or opening stock counts written on paper with no
                  photo proof.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Midday</span>
                <span>
                  Staff claim &quot;POS is down&quot; to divert transfers, or
                  supplier invoices jump silently.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Afternoon</span>
                <span>
                  Side stock or private jobs run using your diesel, generator,
                  and premises.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Closing</span>
                <span>
                  Cash sales go unbanked and 5 check-in calls still leave
                  margins unclear.
                </span>
              </div>
            </div>

            <div className="day-col after">
              <h3>
                <span className="day-col-icon after">
                  <ShieldCheck size={16} />
                </span>{" "}
                Running On OwnerSight Controls
              </h3>
              <div className="day-item">
                <span className="day-time">Opening</span>
                <span>
                  Photo-verified opening readings and stock handovers tied to
                  individual logins.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Midday</span>
                <span>
                  Customer receipts print &quot;Pay only to official
                  account&quot;; branch price spikes trigger alerts.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Afternoon</span>
                <span>
                  Random surprise counts with photo evidence and diesel-to-sales
                  checks flag gaps.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Closing</span>
                <span>
                  Expected bank lodgements reconcile cleanly into one 5-minute
                  brief per business.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="dark-band">
          <div className="section-header">
            <h2>
              First protect your margins. Then build a business that outlives
              you.
            </h2>
            <p>
              Start with Protect to stop diversions, pilferage, and blind spots.
              Add Grow to track branch margins, tax thresholds, SOPs, and repeat
              customer sales.
            </p>
          </div>

          <div className="tiers-grid">
            <div className="tier-card">
              <span className="tier-badge">Tier 1: Protect (Control Layer)</span>
              <h3>Close Leaks &amp; Verify Every Naira</h3>
              <p>
                Evidence-backed controls across retail, stations, hospitality,
                farms, and logistics.
              </p>
              <ul className="tier-list">
                <li>
                  <Check size={16} strokeWidth={2.8} /> Official bank and POS
                  whitelisting with daily auto-reconciliation
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> App-triggered surprise
                  stock counts with photo evidence
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Anomaly alerts on voids,
                  discounts, and frequent &quot;POS down&quot; logs
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Procurement approvals,
                  branch price benchmarking, and GPS delivery photos
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Anonymous tip line for
                  staff and customers (tips detect 43% of fraud)
                </li>
              </ul>
            </div>

            <div className="tier-card grow">
              <span className="tier-badge">
                Tier 2: Grow (Margins &amp; Continuity)
              </span>
              <h3>Scale Profit, Compliance &amp; Retention</h3>
              <p>
                Turn clean daily operations into higher profit, tax readiness,
                and repeat buyers.
              </p>
              <ul className="tier-list">
                <li>
                  <Check size={16} strokeWidth={2.8} /> Margin tracking per
                  branch and per product so rising costs never hide
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> 2026 tax-ready records,
                  ₦100m turnover alerts, and lender statements
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> SOP library, separated
                  duties, and staff recognition scores
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Consent-based WhatsApp
                  customer capture, 30-day win-backs, and follow-ups
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Sector templates for
                  filling stations, hotels, restaurants, farms, and fleets
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>What is included in your December Leakage Audit</h2>
            <p>
              One focused operational audit built around Nigerian business
              realities, with 100% of your fee credited toward setup.
            </p>
          </div>

          <div className="stack-grid">
            <div className="stack-visual">
              <div className="stack-shelf">
                <div className="stack-doc">
                  <ShieldCheck size={20} /> Conditional
                  <br />
                  Audit Refund
                  <br />
                  Policy
                </div>
                <div className="stack-doc center">
                  <ScanSearch size={22} /> DECEMBER
                  <br />
                  LEAKAGE
                  <br />
                  AUDIT
                </div>
                <div className="stack-doc">
                  <Layers size={20} /> Sector
                  <br />
                  Control
                  <br />
                  Playbook
                </div>
              </div>
              <p style={{ fontSize: 12, color: "#6B7280", fontWeight: 600 }}>
                Your ₦29,999 fee is 100% credited if you proceed to setup
              </p>
            </div>

            <div>
              <ul className="stack-checklist">
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Inspection of payment channels, POS logs, cash banking, and
                  stock flow
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Sector-specific loophole report covering supplier, shift, and
                  margin risks
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Custom Protect &amp; Grow roadmap across all branches or
                  businesses
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  ₦29,999 fee credited 100% toward setup if you move forward
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Backed by our Conditional Audit Refund Policy
                </li>
              </ul>
              <a href="#audit-form-card" className="cta-btn">
                <span className="cta-btn-main">
                  Diagnose Gaps &amp; Book Audit (₦29,999)
                </span>
                <span className="cta-btn-sub">
                  Credited 100% Toward Setup If You Proceed
                </span>
              </a>
            </div>
          </div>

          <hr
            style={{
              border: "none",
              borderTop: "1px solid #E5E7EB",
              margin: "36px 0 28px",
            }}
          />

          <div className="section-header" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 26 }}>Frequently Asked Questions</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`faq-item ${isOpen ? "open" : ""}`}
                >
                  <button
                    type="button"
                    className="faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    {item.q}
                    <span className="faq-plus">
                      <Plus size={18} />
                    </span>
                  </button>
                  {isOpen && <div className="faq-a">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="section-card" style={{ textAlign: "center" }}>
          <div className="section-header" style={{ marginBottom: 24 }}>
            <h2>
              Start the new year seeing every business in clear numbers, without
              standing at the counter every day.
            </h2>
            <p>
              Put proven oversight controls, branch margin tracking, and
              tax-ready records in place this December.
            </p>
          </div>
          <div className="centered-cta-wrap">
            <a href="#audit-form-card" className="cta-btn">
              <span className="cta-btn-main">
                Diagnose My Business &amp; Book Audit (₦29,999)
              </span>
              <span className="cta-btn-sub">
                Up to {spotsRemaining} Businesses • ₦29,999 Credited To Setup
              </span>
            </a>
            <div className="cta-scarcity">
              {cohortLabel} Open Until {cutoffText}
            </div>
          </div>
        </section>

        <footer>
          <strong>OwnerSight</strong> | Operated by Richard Eze &amp; Team
          <br />
          <span>{businessAddress}</span>
          <br />
          Phone:{" "}
          <a
            href={`tel:${displayPhone.replace(/\s+/g, "")}`}
            style={{ textDecoration: "underline" }}
          >
            {displayPhone}
          </a>{" "}
          • Email:{" "}
          <a
            href="mailto:hello@ownersight.ng"
            style={{ textDecoration: "underline" }}
          >
            hello@ownersight.ng
          </a>
          <div className="footer-links">
            <button type="button" onClick={() => setLegalModal("privacy")}>
              Privacy Policy
            </button>
            <button type="button" onClick={() => setLegalModal("terms")}>
              Terms of Service
            </button>
            <button type="button" onClick={() => setLegalModal("refund")}>
              Audit Refund Policy
            </button>
          </div>
          <p className="footer-disclaimer">
            Pricing Currency: Nigerian Naira (NGN). Research citations (ACFE
            Occupational Fraud 2026 and Moniepoint Informal Economy Report 2025)
            reflect third-party studies and are not guarantees of specific
            financial savings or profit outcomes. OwnerSight provides operational
            record-keeping and oversight workflows, not formal legal, audit, or
            tax advisory services; consult a licensed accountant regarding the
            2026 Nigeria Tax Act. This site is not affiliated with Meta
            Platforms, Inc., TikTok, or WhatsApp LLC.
          </p>
        </footer>
      </div>

      {legalModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLegalModal(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-head">
              <h3 style={{ fontSize: 18 }}>
                {legalModal === "privacy" && "Privacy Policy"}
                {legalModal === "terms" && "Terms of Service"}
                {legalModal === "refund" && "Audit Refund Policy"}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setLegalModal(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              {legalModal === "privacy" && (
                <>
                  <p>
                    <strong>OwnerSight</strong> (operated by Richard Eze and
                    team, Lagos, Nigeria) respects your privacy. This policy
                    explains how we handle information you submit on this page.
                  </p>
                  <p>
                    <strong>Information Collected:</strong> We collect the name,
                    business name, city, WhatsApp phone number, sector, team
                    scale, operational challenge, and timeline you voluntarily
                    provide to evaluate fit and tailor your Leakage Audit.
                  </p>
                  <p>
                    <strong>How We Use It:</strong> Your details are used solely
                    to communicate with you on WhatsApp or email regarding your
                    audit enquiry and service delivery. We do not sell, rent, or
                    trade your personal or business data to third parties.
                  </p>
                  <p>
                    <strong>Data Deletion:</strong> You may request deletion of
                    your enquiry details at any time by emailing{" "}
                    <a
                      href="mailto:hello@ownersight.ng"
                      style={{ textDecoration: "underline" }}
                    >
                      hello@ownersight.ng
                    </a>
                    .
                  </p>
                </>
              )}
              {legalModal === "terms" && (
                <>
                  <p>
                    By booking an audit or engaging OwnerSight, you agree to
                    provide accurate business records and operational
                    information needed for assessment.
                  </p>
                  <p>
                    <strong>Scope:</strong> The December Leakage Audit covers an
                    operational review of cash, transfer and POS reconciliation,
                    discount controls, and inventory workflows, delivered with a
                    written findings breakdown and sector control roadmap.
                  </p>
                  <p>
                    <strong>Setup Credit:</strong> If you proceed to full Protect
                    system setup within 14 days of audit delivery, 100% of your
                    ₦29,999 audit fee is credited toward your setup fee.
                  </p>
                  <p>
                    <strong>No Absolute Financial Guarantee:</strong> Software
                    and operational controls reduce risk but depend on proper
                    team adherence; OwnerSight does not guarantee zero loss or
                    specific profit outcomes, and does not provide formal legal
                    or tax advice.
                  </p>
                </>
              )}
              {legalModal === "refund" && (
                <>
                  <p>
                    <strong>Eligibility:</strong> If you complete the full audit
                    onboarding interview and provide the requested sales, bank
                    or POS, and stock records, and our team fails to identify
                    actionable operational gaps or leakage risks valued at least
                    at the ₦29,999 audit fee, you may request a full refund
                    within 7 days of receiving your audit report.
                  </p>
                  <p>
                    <strong>How To Request:</strong> Email{" "}
                    <a
                      href="mailto:hello@ownersight.ng"
                      style={{ textDecoration: "underline" }}
                    >
                      hello@ownersight.ng
                    </a>{" "}
                    or message our WhatsApp support line with your audit
                    reference. Approved refunds are processed within 5 business
                    days via bank transfer.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
EOF

cat << 'EOF' > src/app/page.tsx
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import LandingInteractive from "@/components/LandingInteractive";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let spotsRemaining = 6;
  let cohortLabel = "December Cohort";
  let cutoffText = "December 20";

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase
      .from("cohort_config")
      .select("spots_remaining, cohort_label, cutoff_text")
      .eq("id", 1)
      .single();

    if (data) {
      spotsRemaining = data.spots_remaining;
      cohortLabel = data.cohort_label;
      cutoffText = data.cutoff_text;
    }
  }

  return (
    <LandingInteractive
      spotsRemaining={spotsRemaining}
      cohortLabel={cohortLabel}
      cutoffText={cutoffText}
    />
  );
}
EOF

echo "Installing dependencies..."
npm install next react react-dom @supabase/supabase-js lucide-react
npm install -D typescript @types/node @types/react @types/react-dom eslint eslint-config-next

git init
git add .
git commit -m "Initial OwnerSight Next.js + Supabase landing page"

echo "Done! Your full Next.js + Supabase repo is built and committed."