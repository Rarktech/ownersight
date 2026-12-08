const EMAIL = "peterrichard013@gmail.com";
const UPDATED = "8 December 2026";

function Mail() {
  return (
    <a href={`mailto:${EMAIL}`} style={{ textDecoration: "underline" }}>
      {EMAIL}
    </a>
  );
}

export function PrivacyContent() {
  return (
    <>
      <p>
        <em>Last updated: {UPDATED}</em>
      </p>
      <p>
        <strong>OwnerSight</strong> is a service operated by{" "}
        <strong>Rarktech Ltd</strong>, Nigeria (&quot;we&quot;, &quot;us&quot;).
        This policy explains what information we collect on this website, why
        we collect it, and your choices.
      </p>
      <h3>Information we collect</h3>
      <p>
        <strong>Information you give us:</strong> your name, business name and
        city, WhatsApp number, sector, team size, number of branches, main
        business challenge and timeline, entered in our audit form.
      </p>
      <p>
        <strong>Information collected automatically:</strong> pages viewed,
        buttons clicked, form steps completed, campaign tags in the link you
        used (such as utm_source), and a random session ID stored in your
        browser for that visit. We may use the TikTok Pixel and Meta Pixel to
        measure the performance of our ads; these tools may set cookies and
        collect device and browsing information under TikTok&apos;s and
        Meta&apos;s own privacy policies.
      </p>
      <h3>How we use it</h3>
      <p>
        To contact you on WhatsApp, phone or email about your audit enquiry; to
        prepare and deliver your audit and any services you buy; to understand
        how visitors use this page so we can improve it; and to measure our
        advertising.
      </p>
      <h3>Sharing</h3>
      <p>
        We do not sell or rent your information. We share it only with service
        providers that help us run this site and our service (for example our
        hosting, database and payment providers, and advertising platforms for
        measurement), or where the law requires it.
      </p>
      <h3>Storage and retention</h3>
      <p>
        Your information is stored securely with our cloud database provider.
        We keep enquiry details for up to 24 months, or longer if you become a
        client, and then delete them.
      </p>
      <h3>Your rights</h3>
      <p>
        Under the Nigeria Data Protection Act 2023, you can ask to see, correct
        or delete your information, or withdraw your consent to being contacted,
        at any time. Email <Mail /> and we will respond within 30 days.
      </p>
      <h3>Contact</h3>
      <p>
        Rarktech Ltd · <Mail />
      </p>
    </>
  );
}

export function TermsContent() {
  return (
    <>
      <p>
        <em>Last updated: {UPDATED}</em>
      </p>
      <p>
        These terms apply to the OwnerSight website and services, operated by{" "}
        <strong>Rarktech Ltd</strong>, Nigeria. By booking an audit or using
        our services, you agree to them.
      </p>
      <h3>The Leakage Audit</h3>
      <p>
        The audit is an operational review of how money, stock and staff move
        in your business, including cash, transfer and POS records, discount
        controls and stock workflows. You receive a written report of the gaps
        we find and a recommended plan.
      </p>
      <h3>Your responsibilities</h3>
      <p>
        You agree to give accurate information and the records we reasonably
        need to carry out the audit and any setup.
      </p>
      <h3>Fees and setup credit</h3>
      <p>
        The audit fee is ₦29,999. If you start full setup within 14 days of
        receiving your audit report, 100% of the audit fee is credited toward
        your setup fee. Prices for setup and monthly plans are agreed in writing
        before any work begins.
      </p>
      <h3>Refunds</h3>
      <p>
        Audit refunds follow our <a href="/refund" style={{ textDecoration: "underline" }}>Audit Refund Policy</a>.
      </p>
      <h3>No guarantee of results</h3>
      <p>
        Our systems and controls reduce risk, but results depend on how your
        team uses them. We do not guarantee zero loss, specific savings or
        profit. We do not provide legal, audit or tax advice; speak to a
        licensed professional for those.
      </p>
      <h3>Liability</h3>
      <p>
        To the extent the law allows, our total liability for any claim is
        limited to the fees you paid us for the service in question.
      </p>
      <h3>Changes and contact</h3>
      <p>
        We may update these terms and will post the new version on this page.
        Questions: <Mail />.
      </p>
    </>
  );
}

export function RefundContent() {
  return (
    <>
      <p>
        <em>Last updated: {UPDATED}</em>
      </p>
      <h3>Eligibility</h3>
      <p>
        If you complete the full audit interview and provide the requested
        sales, bank or POS, and stock records, and we do not identify actionable
        gaps or leakage risks worth at least the ₦29,999 audit fee, you may
        request a full refund within 7 days of receiving your audit report.
      </p>
      <h3>How to request</h3>
      <p>
        Email <Mail /> or message us on WhatsApp with your business name.
        Approved refunds are paid by bank transfer within 5 business days.
      </p>
    </>
  );
}
