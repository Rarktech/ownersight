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
