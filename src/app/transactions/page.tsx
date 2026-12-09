export default function TransactionsPage() {
  return (
    <section className="content-section">
      <div className="container form-shell">
        <div className="section-kicker">MFA TRANSACTION TRACKING</div>
        <h1 style={{ fontSize: 42 }}>Transaction tracking is not yet active</h1>
        <p className="form-note">
          The current database migration forces every transaction record to have
          simulation_only = true. MFA will not present simulated records as real
          customer transactions. This page will be enabled only after the
          tracking schema and access policies are safely reconciled and approved.
        </p>
        <p className="form-note">
          MFA does not receive, hold, transfer or pay out customer funds.
        </p>
      </div>
    </section>
  );
}