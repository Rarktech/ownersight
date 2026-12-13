"use client";

import { useState } from "react";
import { trackEvent, sessionId } from "@/lib/track";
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
  Users,
  Clock,
  Target,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";


const INDUSTRY_CHECKS: Record<string, string[]> = {
  "Retail / Supermarket": [
    "Check every sale against what actually entered your account",
    "Stop \"POS is down, pay into this account\" with a pay-official-account-only rule",
    "Surprise stock counts with photo proof, under each staff member's name",
  ],
  "Filling Station / Energy": [
    "Opening and closing pump readings with photo proof",
    "Litres sold vs. tank level vs. money banked, every day",
    "Alerts when the money banked is less than it should be",
  ],
  "Hotel / Restaurant / Lounge": [
    "Rooms and tables sold vs. money received, plus kitchen stock tracking",
    "Catch side-selling, diesel waste and unapproved free drinks or rooms",
    "Pay-official-account-only rule and an anonymous tip line for staff and guests",
  ],
  "Pharmacy / Clinic": [
    "Store vs. counter stock records and surprise photo counts",
    "HMO, POS and transfer payments matched against your official account",
    "Each staff member's sales and shift handovers recorded under their name",
  ],
  "Agro / Farm / Logistics": [
    "Farm stock records (birds, feed, eggs) or trip records vs. fuel spent",
    "Delivery photos and location confirmation, matched to cash collected",
    "Supplier price checks and an anonymous tip line",
  ],
  "Multi-Business Group": [
    "All your businesses on one phone dashboard, with one WhatsApp summary each evening",
    "Profit per branch, and approval before big purchases",
    "Clear rules for each role, staff check-ins and weekly sign-offs",
  ],
};

const ALWAYS_INCLUDED =
  "Your whole business on your phone: revenue, stock and staff, live, any time";

const CHALLENGE_LABEL: Record<string, string> = {
  "Money not reaching my account": "missing money",
  "Stock going missing": "missing stock",
  "Staff need me for everything": "staff who need you for everything",
  "Can't leave the business": "never being able to leave",
};

const URGENCY_LABEL: Record<string, string> = {
  "Immediately (This week)": "this week",
  "Within 30 days": "within 30 days",
  "Just exploring options": "when you're ready",
};

function trackPixel(
  eventName: string,
  payload: Record<string, unknown> = {},
  options?: { event_id?: string }
) {
  if (typeof window === "undefined") return;
  const win = window as unknown as {
    ttq?: {
      track: (
        e: string,
        p: Record<string, unknown>,
        o?: { event_id?: string }
      ) => void;
    };
    fbq?: (t: string, e: string, p: Record<string, unknown>) => void;
  };
  win.ttq?.track(eventName, payload, options);
  win.fbq?.("trackCustom", eventName, payload);
}

export default function AuditFunnel() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [biz, setBiz] = useState("");
  const [phone, setPhone] = useState("");
  const [stage1Error, setStage1Error] = useState("");
  const [started, setStarted] = useState(false);

  function markStarted() {
    if (started) return;
    setStarted(true);
    trackEvent("form_start");
  }

  const [industry, setIndustry] = useState("");
  const [scale, setScale] = useState("");
  const [scaleQualified, setScaleQualified] = useState(false);
  const [branches, setBranches] = useState("");
  const [problem, setProblem] = useState("");
  const [urgency, setUrgency] = useState("");
  const [seriousness, setSeriousness] = useState("");
  const [stage2Error, setStage2Error] = useState("");

  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2349067929676";
  const paystackUrl = process.env.NEXT_PUBLIC_PAYSTACK_URL || "";

  const isQualified =
    scaleQualified ||
    (branches !== "" && branches !== "1 Location") ||
    industry === "Multi-Business Group";

  const stepMeta = {
    1: { label: "Step 1 of 3: Your Details", pct: "33%" },
    2: { label: "Step 2 of 3: Your Business", pct: "66%" },
    3: { label: "Step 3 of 3: Your Audit Plan", pct: "100%" },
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
    const eventId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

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
          session_id: sessionId(),
          event_id: eventId,
          page_url: window.location.href,
        }),
      });
      const json = await res.json();
      if (json.id) setLeadId(json.id);
      trackEvent("step1_submit", { lead_id: json.id });
    } catch {
      // Proceed even if network hiccup
    } finally {
      setSubmitting(false);
    }

    trackPixel("SubmitForm", { step: 1 }, { event_id: eventId });
    setStep(2);
  }

  async function handleStage2Next() {
    if (!industry || !scale || !branches || !problem || !urgency) {
      setStage2Error(
        "Please answer all 4 questions above to see your audit plan."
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

    trackEvent("step2_submit", {
      lead_id: leadId,
      meta: { qualified: qualifiedNow },
    });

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
    trackEvent("pay_click", { lead_id: leadId });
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
          "AUDIT: Hi Rarktech team, I completed the 3-step form and I am ready to book my Leakage Audit (₦29,999)."
        ),
        "_blank"
      );
    }
  }

  const checklist =
    INDUSTRY_CHECKS[industry] || INDUSTRY_CHECKS["Retail / Supermarket"];

  return (
    <div className="offer-card" id="audit-form-card">
      <div className="offer-kicker">The Leakage Audit</div>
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
              Leak Check
            </div>
            <div className="mini-deliverable">
              <span className="mini-icon-box">
                <BarChart3 size={15} />
              </span>
              Staff Check
            </div>
            <div className="mini-deliverable">
              <span className="mini-icon-box">
                <FileCheck2 size={15} />
              </span>
              Your Plan
            </div>
          </div>

          <h3 className="stage-title">Book Your Audit</h3>
          <p className="stage-sub">
            Tell us a little about your business. It takes less than a minute.
          </p>

          <div className="field-group">
            <div>
              <label htmlFor="leadName">Full Name</label>
              <input
                id="leadName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={markStarted}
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
                {submitting ? "Saving..." : "Next: Tell Us Your Biggest Headache"}{" "}
                <ArrowRight size={16} />
              </span>
              <span className="cta-btn-sub">Takes 20 seconds • No payment yet</span>
            </button>
          </div>

          <p className="form-consent">
            We&apos;ll only use your number to contact you about your audit. By
            continuing, you agree to our{" "}
            <a href="/privacy">Privacy Policy</a>{" "}
            &amp;{" "}
            <a href="/terms">Terms</a>
            .
          </p>
        </div>
      )}

      {step === 2 && (
        <div className="funnel-stage">
          <h3 className="stage-title">Your Business &amp; Biggest Headache</h3>
          <p className="stage-sub">
            Pick what fits your business so we know where to look first.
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

          <span className="tile-section-label">2. How many staff and branches?</span>
          <div className="tile-grid-3">
            {[
              { val: "1 to 4 Staff (Starter)", main: "1 to 4 Staff", sub: "Small team", q: false },
              { val: "5 to 15 Staff (High-Volume)", main: "5 to 15 Staff", sub: "Growing", q: true },
              { val: "15+ Staff (Multi-Shift)", main: "15+ Staff", sub: "Large team", q: true },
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
            3. What worries you most right now?
          </span>
          <div className="tile-grid-2">
            {[
              { val: "Money not reaching my account", label: "Missing money", Icon: CreditCard },
              { val: "Stock going missing", label: "Missing stock", Icon: Boxes },
              { val: "Staff need me for everything", label: "Staff issues", Icon: Users },
              { val: "Can't leave the business", label: "Always needed", Icon: Clock },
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
            4. How soon do you want this fixed?
          </span>
          <div className="tile-grid-3">
            {[
              { val: "Immediately (This week)", label: "This Week", tier: "high" },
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
                {submitting ? "Generating..." : "See My Audit Plan"}{" "}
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
                  : "Your Audit Plan"}
              </h3>
              <p className="stage-sub">
                For {biz}. Here&apos;s what your audit will focus on.
              </p>

              <div className="audit-preview-box">
                <div className="audit-preview-head">
                  <span>{industry} Audit</span>
                  <span>Step 3 of 3</span>
                </div>
                <div className="audit-priority-pill">
                  <Target size={13} />
                  <span>
                    First fix: {CHALLENGE_LABEL[problem] || problem}, {URGENCY_LABEL[urgency] || urgency}
                  </span>
                </div>
                <ul className="audit-focus-list">
                  {[...checklist, ALWAYS_INCLUDED].map((item) => (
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
                    Audit Fee
                  </div>
                  <div style={{ fontSize: 11, color: "var(--ink-muted)" }}>
                    100% credited to setup if you proceed
                  </div>
                </div>
                <strong>₦29,999</strong>
              </div>

              <button type="button" className="cta-btn" onClick={handlePayClick}>
                <span className="cta-btn-main">
                  Book My Audit (₦29,999) <ArrowRight size={16} />
                </span>
                <span className="cta-btn-sub">
                  {seriousness === "low"
                    ? "Book now when ready, or ask questions on WhatsApp below"
                    : "Priority slot this week + WhatsApp onboarding"}
                </span>
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  trackPixel("Contact", { stage: 3, seriousness });
                  trackEvent("whatsapp_click", { lead_id: leadId });
                  window.open(
                    buildWhatsAppUrl(
                      "AUDIT ENQUIRY: Hi Rarktech team, I completed the 3-step assessment and have a quick question before booking:"
                    ),
                    "_blank"
                  );
                }}
              >
                <MessageCircle size={15} />
                <span>
                  {seriousness === "low"
                    ? "Still exploring? Ask our team a question on WhatsApp"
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
                <h4>Built For Busy Businesses With Staff</h4>
                <p>
                  Our hands-on Leakage Audit is designed mainly for businesses
                  with 5 or more staff or more than one branch. For smaller
                  teams, chat with us on WhatsApp to see if it fits, or ask
                  about our starter options.
                </p>
              </div>

              <button
                type="button"
                className="cta-btn"
                onClick={() => {
                  trackPixel("Contact", { stage: "starter" });
                  trackEvent("starter_click", { lead_id: leadId });
                  window.open(
                    buildWhatsAppUrl(
                      "STARTER OPTIONS: Hi Rarktech team, here are my business details. I'd like to hear about lighter options:"
                    ),
                    "_blank"
                  );
                }}
              >
                <span className="cta-btn-main">
                  Chat With Our Team On WhatsApp <MessageCircle size={16} />
                </span>
                <span className="cta-btn-sub">
                  Confirm fit or ask about starter options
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
            <a href="/terms">Terms</a>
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
        {paystackUrl.trim()
          ? "Pay by card or bank transfer • WhatsApp onboarding"
          : "Book on WhatsApp • Pay by bank transfer"}
      </div>
    </div>
  );
}
