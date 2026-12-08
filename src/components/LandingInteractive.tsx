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

// Audio testimonials: put each voice note in public/testimonials/
// and add one entry per file. Only use real people describing what
// actually happened when working with you.
const AUDIO_TESTIMONIALS: { src: string; name: string; context: string }[] = [
  {
    src: "/testimonials/voice-note-1.mp3",
    name: "Someone we've worked with",
    context: "WhatsApp voice note",
  },
];

const FAQS = [
  {
    q: "I pay salaries on time and treat my staff like family. Do I still need this?",
    a: "Yes. Good pay does not stop money from leaking. Missing systems do. When there is no system, even good staff get careless. A clear system protects your money and your relationship with your honest staff.",
  },
  {
    q: "My business runs mostly on cash and paper books today. Will this work?",
    a: "Yes. OwnerSight does not assume you already have clean accounting software. Data can be captured through simple WhatsApp entries, photos of daily sales books, and official bank or POS feeds.",
  },
  {
    q: "Won't strict monitoring make good staff feel distrusted and quit?",
    a: "No. The system is built to make honest staff look good. Each person's work is recorded under their own name, so your reliable workers get credit instead of everyone being suspected together.",
  },
  {
    q: "My staff call me for every small decision. Can this fix that?",
    a: "Yes. During the audit we map who is responsible for what. Then we set up simple rules and daily check-ins, so staff know what to do without calling you, and you can see what each person did from your phone.",
  },
  {
    q: "Why is there a ₦29,999 fee, and why only a few businesses at a time?",
    a: "Our team does every audit by hand, studying your records and how your business runs, so we can only take a few businesses each week. The ₦29,999 fee is 100% credited toward setup if you continue with us, and it is covered by our Conditional Audit Refund Policy.",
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
    process.env.NEXT_PUBLIC_DISPLAY_PHONE || "";
  const businessAddress =
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "Nigeria";

  return (
    <>
      <div className="urgency-strip">
        <span className="dot" />
        <span>
          <strong>Limited slots:</strong> We&apos;re only taking a few
          businesses this week to get them ready for 2027.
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
                <span className="avatar-circle badge-blue">
                  <Check size={13} />
                </span>
              </div>
              <span className="nav-trust-text">Hands-on audits by Richard Eze &amp; team</span>
            </div>
          </nav>
        </div>

        <section className="hero">
          <h1>
            Stop being the system in your own business.
          </h1>
          <p className="hero-sub">
            For business owners making ₦5 million or more a month. Monitor your
            whole business live from your phone, any time: track revenue,
            stock, expenses and staff, plus a simple WhatsApp report every
            evening.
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
                      <Video size={14} /> 3-Minute Video
                    </span>
                    <h3>Watch How Owners Run Their Business Without Being There</h3>
                    <p>Video loading soon.</p>
                  </div>
                )}
              </div>

              <div className="dark-promo-banner">
                <div className="shield-mini">
                  THIS
                  <br />
                  WEEK
                  <br />
                  FEW SLOTS
                </div>
                <div>
                  <span className="promo-tag">
                    Leakage Audit: Limited Slots
                  </span>
                  <h3>
                    Only A Few Businesses This Week, To Get Them Ready For 2027
                  </h3>
                  <p>
                    Audit fee (₦29,999) is 100% credited toward setup if you
                    continue with us.
                  </p>
                </div>
              </div>

              <div className="proof-card">
                <div className="proof-stat-box">
                  <span>10s</span>
                  <small>Voice note</small>
                </div>
                <div>
                  <div className="proof-meta">
                    <span className="proof-label">
                      Don&apos;t Just Take Our Word For It
                    </span>
                    <span className="verified-chip">
                      <BookOpen size={13} /> Someone We&apos;ve Worked With
                    </span>
                  </div>
                  <p>
                    Hear what someone we&apos;ve worked with said about working
                    with Richard and the team. Press play on the video above to
                    hear the voice note.
                  </p>
                </div>
              </div>
            </div>

            <AuditFunnel onOpenLegal={(type) => setLegalModal(type)} />
          </div>
        </section>

        <section className="industry-strip">
          <p>
            Built For Owners Who Are Tired Of Standing At The Counter Every Day
          </p>
          <div className="industry-pills">
            <span className="ind-pill">
              <Building2 size={15} /> Shop &amp; Business Owners Doing ₦5M+ Monthly
            </span>
            <span className="ind-pill">
              <Globe size={15} /> Owners With 2 Or More Branches
            </span>
            <span className="ind-pill">
              <Briefcase size={15} /> Owners With A Job, Or Living Abroad
            </span>
            <span className="ind-pill">
              <Users size={15} /> Businesses With 5 Or More Staff
            </span>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>
              <span className="red-word">
                When you&apos;re not there,
              </span>{" "}
              your business runs on trust
            </h2>
            <p>
              Sales suddenly get &quot;slow.&quot; Stock goes missing. Customers
              say they paid, but the money isn&apos;t in the account. Your staff
              call you for every small decision, and you find out about problems
              weeks later. You&apos;re not a bad manager. Your business just has
              no system, so you&apos;ve become the system.
            </p>
          </div>

          <div className="compare-grid">
            <div className="compare-box">
              <h3>What Most Owners Try Today</h3>
              <ul className="compare-list">
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  POS apps record sales, but don&apos;t check that the money
                  reached your account
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  CCTV only shows you what happened after the money or stock is
                  gone
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Accountants check last month&apos;s books, weeks too late
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Asking relatives to watch your staff causes tension and half
                  stories
                </li>
                <li>
                  <span className="icon-x">
                    <X size={12} strokeWidth={3} />
                  </span>{" "}
                  Sales-book photos in WhatsApp groups still leave you doing the
                  maths
                </li>
              </ul>
            </div>

            <div className="compare-box good">
              <h3>What You Get With OwnerSight</h3>
              <ul className="compare-list">
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  One system for your whole business, or all your branches
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  We check every sale against what actually entered your account,
                  every day
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  We tell you when something doesn&apos;t add up, and which staff
                  or shift it came from
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Surprise stock counts with photo proof, and fair credit for honest
                  staff
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  Your own dashboard on your phone to monitor revenue, stock and
                  staff live, any time, plus a WhatsApp report every evening
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>
              Three places{" "}
              <span className="blue-mark">
                money quietly leaves your business
              </span>
            </h2>
            <p>
              It&apos;s rarely one big theft. It&apos;s small leaks every day
              that nobody notices for months.
            </p>
          </div>

          <div className="bento-3">
            <div className="bento-card">
              <h3>
                &quot;POS is down, pay into this account&quot;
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
              <h3>Sales are up, but profit keeps shrinking</h3>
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
                Your staff need you for every small decision
              </h3>
              <div className="bento-ui">
                <div className="ui-row">
                  <span>Staff Check-Ins Today</span>
                  <span className="badge-ok">All Logged</span>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#4B5563",
                    marginTop: 6,
                    lineHeight: 1.4,
                  }}
                >
                  Someone comes late, someone covers for them, and you find out
                  weeks later. We set clear rules and daily check-ins so work
                  continues without you.
                </div>
              </div>
            </div>
          </div>

          <div className="centered-cta-wrap">
            <a href="#audit-form-card" className="cta-btn">
              <span className="cta-btn-main">
                Book My Audit
              </span>
            </a>
            <p className="cta-footnote">
              Backed by our Conditional Audit Refund Policy under our Terms of
              Service.
            </p>
            <div className="cta-scarcity">
              Only A Few Businesses This Week • ₦29,999
            </div>
          </div>
        </section>

        {AUDIO_TESTIMONIALS.length > 0 && (
          <section className="section-card">
            <div className="section-header">
              <h2>
                Don&apos;t just take our word for it.{" "}
                <span className="blue-mark">Hear it from them.</span>
              </h2>
              <p>
                Real WhatsApp voice notes from people who have worked with
                Richard and the team. Press play.
              </p>
            </div>
            <div className="bento-3">
              {AUDIO_TESTIMONIALS.map((t) => (
                <div className="bento-card" key={t.src}>
                  <h3>{t.name}</h3>
                  <div className="bento-ui">
                    <div className="ui-row">
                      <span>{t.context}</span>
                      <span className="badge-ok">
                        <Check size={11} /> Real client voice
                      </span>
                    </div>
                    <audio
                      controls
                      preload="none"
                      src={t.src}
                      style={{ width: "100%", marginTop: 8 }}
                    >
                      Your browser can&apos;t play this audio.
                    </audio>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="section-card">
          <div className="section-header">
            <h2>
              How it works, even if you still use cash and paper books
            </h2>
            <p>
              You don&apos;t need any software to start. We work with how your
              business already runs.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card glow-1">
              <span className="step-tag">Step #1: We Study</span>
              <h3>We Learn Your Business</h3>
              <p>
                We ask detailed questions about how money, stock and staff move
                in your business, until we understand it better than anyone. Then
                we show you every gap we find.
              </p>
            </div>
            <div className="step-card glow-2">
              <span className="step-tag">Step #2: We Set Up</span>
              <h3>We Build Your System</h3>
              <p>
                Simple daily recording through WhatsApp, sales-book photos or your
                POS, plus sales-to-bank checks, surprise stock counts and an
                anonymous tip line.
              </p>
            </div>
            <div className="step-card glow-3">
              <span className="step-tag">Step #3: You Monitor</span>
              <h3>Your Business On Your Phone</h3>
              <p>
                Check revenue, stock and staff live from your phone, any time of
                day. Every evening you also get a WhatsApp summary of what
                doesn&apos;t add up.
              </p>
            </div>
          </div>

          <div className="listen-box">
            <h3>Why fix it now instead of later:</h3>
            <div className="listen-pills">
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <ShieldAlert size={14} />
                </span>
                Getting lost money back is hard. Stopping the leak early is
                much cheaper
              </div>
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <Layers size={14} />
                </span>
                Clear rules for every role, so your business can run without you
                every day
              </div>
              <div className="listen-pill">
                <span className="listen-pill-icon">
                  <Plane size={14} />
                </span>
                Travel, rest or open another branch, and still watch your
                business live from your phone
              </div>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>A normal day: running on trust vs. running on a system</h2>
            <p>
              The same business, the same staff. The difference is whether
              anyone is checking.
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
                  Opening stock written on paper, with no proof.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Midday</span>
                <span>
                  &quot;POS is down&quot; and customers pay into another
                  account. Supplier prices go up quietly.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Afternoon</span>
                <span>
                  Side business running with your stock, fuel and shop.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Closing</span>
                <span>
                  Cash doesn&apos;t reach the bank, and after 5 phone calls you
                  still don&apos;t know how the day went.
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
                  Opening stock counted with photo proof, under each staff
                  member&apos;s name.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Midday</span>
                <span>
                  Customers only pay into your official account. You&apos;re
                  alerted when supplier prices jump.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Afternoon</span>
                <span>
                  Surprise stock counts with photo proof catch gaps the same day.
                </span>
              </div>
              <div className="day-item">
                <span className="day-time">Closing</span>
                <span>
                  Sales match what entered the bank. You checked it all on your
                  phone during the day, and the evening report confirms it.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="dark-band">
          <div className="section-header">
            <h2>
              First, stop the leaks. Then, grow.
            </h2>
            <p>
              Protect stops money and stock from leaking. Grow brings back
              customers and helps you make more from the business you already
              have.
            </p>
          </div>

          <div className="tiers-grid">
            <div className="tier-card">
              <span className="tier-badge">Tier 1: Protect (Control Layer)</span>
              <h3>Stop The Leaks</h3>
              <p>
                For shops, supermarkets, filling stations, hotels, restaurants,
                pharmacies, farms and logistics.
              </p>
              <ul className="tier-list">
                <li>
                  <Check size={16} strokeWidth={2.8} /> Live dashboard on your
                  phone: revenue, stock and staff at any time
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Surprise stock counts
                  with photo proof
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Alerts for unapproved
                  discounts, cancelled sales and too many &quot;POS down&quot;
                  claims
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Every sale checked against
                  your account, plus staff check-ins and clear rules
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Anonymous tip line for
                  staff and customers
                </li>
              </ul>
            </div>

            <div className="tier-card grow">
              <span className="tier-badge">
                Tier 2: Grow (Margins &amp; Continuity)
              </span>
              <h3>Bring Customers Back</h3>
              <p>
                Turn the customers you already have into repeat sales.
              </p>
              <ul className="tier-list">
                <li>
                  <Check size={16} strokeWidth={2.8} /> Profit tracking per branch
                  and per product
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Follow-ups for people who
                  asked for a price but didn&apos;t buy
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Clean records for your
                  accountant or bank
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Save every customer&apos;s
                  number (with their permission) and win back those who
                  haven&apos;t bought in 30 days
                </li>
                <li>
                  <Check size={16} strokeWidth={2.8} /> Festive and birthday
                  messages planned ahead
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section-card">
          <div className="section-header">
            <h2>What you get in your Leakage Audit</h2>
            <p>
              One focused audit of how your business really runs, with 100% of
              your fee credited toward setup.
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
                  <ScanSearch size={22} /> YOUR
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
                  A full check of how money comes in, where it goes, and how stock
                  moves
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  A report showing every gap we find, in plain language
                </li>
                <li>
                  <span className="icon-check">
                    <Check size={12} strokeWidth={3} />
                  </span>{" "}
                  A clear plan to stop the leaks and grow, for every branch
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
                  Book My Audit (₦29,999)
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
              Get your time back. Get your money back.
            </h2>
            <p>
              Stop being the system. Let us build one for you, and start 2027
              with your whole business on your phone.
            </p>
          </div>
          <div className="centered-cta-wrap">
            <a href="#audit-form-card" className="cta-btn">
              <span className="cta-btn-main">
                Book My Audit
              </span>
              <span className="cta-btn-sub">
                ₦29,999 • 100% Credited To Setup
              </span>
            </a>
            <div className="cta-scarcity">
              Only A Few Businesses This Week
            </div>
          </div>
        </section>

        <footer>
          <strong>OwnerSight</strong> | Operated by Richard Eze &amp; Team
          <br />
          <span>{businessAddress}</span>
          <br />
          {displayPhone && (
            <>
              Phone:{" "}
              <a
                href={`tel:${displayPhone.replace(/\s+/g, "")}`}
                style={{ textDecoration: "underline" }}
              >
                {displayPhone}
              </a>{" "}
              •{" "}
            </>
          )}
          Email:{" "}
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
            Pricing Currency: Nigerian Naira (NGN). Research citations
            (Moniepoint Informal Economy Report 2025) reflect third-party studies.
            Results vary by business, and we do not guarantee specific savings or
            profit. OwnerSight provides operational
            record-keeping and oversight workflows, not formal legal, audit, or
            tax advisory services; consult a licensed accountant for tax
            matters. This site is not affiliated with Meta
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
                    team, Nigeria) respects your privacy. This policy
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
                    <strong>Scope:</strong> The Leakage Audit covers an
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
