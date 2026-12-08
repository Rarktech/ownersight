import Link from "next/link";

export default function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container">
      <div className="nav-wrap">
        <nav className="nav-bar" aria-label="Primary navigation">
          <Link href="/" className="brand">
            <span>
              <span style={{ color: "#111827" }}>owner</span>
              <span className="brand-accent-o">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" stroke="#E11D48" strokeWidth="2.6" />
                  <circle cx="10" cy="10" r="2.2" fill="#E11D48" />
                </svg>
              </span>
              <span style={{ color: "#111827" }}>sight</span>
            </span>
          </Link>
          <Link href="/" className="nav-trust-text">
            ← Back to home
          </Link>
        </nav>
      </div>
      <section className="section-card legal-page">
        <h1>{title}</h1>
        {children}
      </section>
      <footer>
        <strong>OwnerSight</strong> | Operated by Rarktech Ltd
        <div className="footer-links">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/refund">Audit Refund Policy</Link>
        </div>
      </footer>
    </div>
  );
}
