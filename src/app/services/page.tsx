import Link from "next/link";

const items = [
  ["Agent network management", "Agent registration, profile management, verification workflow and service permissions."],
  ["Customer assistance", "Help customers find verified agents and understand service references."],
  ["Partner services", "A structured way for businesses to coordinate approved agent services."],
  ["Agent branding & advertising", "Professional agent profiles, approved listings and advertising requests."],
  ["Reporting & reconciliation", "Traceable service references and records to support partner-side reconciliation."],
  ["Support & complaints", "Customer support and complaint handling will be opened after the live case-management workflow and access controls are verified."],
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="section-kicker">OUR SERVICES</div>
          <h1>Practical support.<br /><em>Clear accountability.</em></h1>
          <p>Services are enabled according to partner agreements, agent verification and applicable approvals.</p>
        </div>
      </section>
      <section className="content-section">
        <div className="container pillar-grid">
          {items.map(([title, body], i) => (
            <article className="pillar-card" key={title}>
              <span className="pillar-number">0{i + 1}</span>
              <h3 style={{ marginTop: 38 }}>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <div className="container" style={{ marginTop: 28 }}>
          <p className="form-note">
            Money transfer, custody, customer wallets, crypto exchange, escrow and commission payouts are not enabled.
            MFA does not receive, hold or move customer funds. Transaction tracking will only open after the tracking-only
            database model and customer/agent access policies pass review.
          </p>
          <Link className="text-link" href="/become-agent">Apply to join the agent network <span>→</span></Link>
          <br />
          <Link className="text-link" href="/contact">Business and partnership enquiries <span>→</span></Link>
        </div>
      </section>
    </>
  );
}
