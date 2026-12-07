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
