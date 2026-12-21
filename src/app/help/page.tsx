import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SupportTicketForm from "./SupportTicketForm";

export const dynamic = "force-dynamic";

export default async function HelpPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const supabase = configured ? await createClient() : null;
  const authResult = supabase ? await supabase.auth.getUser() : null;
  const user = authResult?.data.user ?? null;

  const { data: tickets } = user && supabase
    ? await supabase.from("support_tickets").select("id,reference_code,subject,status,created_at").eq("requester_id", user.id).order("created_at", { ascending: false }).limit(20)
    : { data: [] };

  // History is optional until the additive support-history migration is applied.
  // A missing table must not break the existing customer help page.
  const ticketIds = (tickets ?? []).map(ticket => ticket.id);
  const { data: events } = user && supabase && ticketIds.length
    ? await supabase.from("support_ticket_events").select("ticket_id,event_type,old_status,new_status,created_at").in("ticket_id", ticketIds).order("created_at", { ascending: true })
    : { data: [] };
  const historyByTicket = new Map<string, NonNullable<typeof events>>();
  for (const event of events ?? []) {
    historyByTicket.set(event.ticket_id, [...(historyByTicket.get(event.ticket_id) ?? []), event]);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="section-kicker">HELP & COMPLAINTS</div>
          <h1>Clear support.<br /><em>Traceable requests.</em></h1>
          <p>Submit a real support request and follow its reference and status from your signed-in account.</p>
        </div>
      </section>
      <section className="content-section">
        <div className="container">
          {user ? <SupportTicketForm /> : (
            <div className="content-card">
              <h2 style={{ fontSize: 24 }}>Ingia ili kuwasiliana na support</h2>
              <p className="form-note">Ombi la msaada linahifadhiwa kwa usalama ndani ya akaunti yako.</p>
              <Link className="button" href="/login?next=/help">Ingia / Login <span>→</span></Link>
            </div>
          )}
          {user && (
            <div className="content-card" style={{ marginTop: 22 }}>
              <h2 style={{ fontSize: 24 }}>Ombi zako za msaada</h2>
              {tickets?.length ? tickets.map(ticket => (
                <div className="portal-tile" key={ticket.id} style={{ marginTop: 10 }}>
                  <strong>{ticket.subject}</strong>
                  <span>{ticket.reference_code} · {ticket.status.replaceAll("_", " ").toUpperCase()}</span>
                  <small>{new Date(ticket.created_at).toLocaleString()}</small>
                  {historyByTicket.get(ticket.id)?.length ? (
                    <div style={{ marginTop: 8 }}>
                      <strong style={{ fontSize: 13 }}>Historia ya ombi</strong>
                      {historyByTicket.get(ticket.id)?.map(event => (
                        <p className="form-note" key={event.created_at + event.event_type}>
                          {new Date(event.created_at).toLocaleString()} · {
                            event.event_type === "created" ? "Ombi limefunguliwa"
                            : event.event_type === "assigned" ? "Ombi limepangiwa mhudumu"
                            : event.event_type === "status_and_assignment_changed" ? "Hali na mhudumu vimebadilishwa"
                            : "Hali imebadilishwa"
                          }{event.new_status ? " · " + event.new_status.replaceAll("_", " ").toUpperCase() : ""}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </div>
              )) : <p className="form-note">Bado hujatuma ombi lolote la msaada.</p>}
            </div>
          )}
          <p className="form-note" style={{ marginTop: 18 }}>MFA ni jukwaa la uratibu wa huduma. Halipokei, halihifadhi wala kuhamisha fedha za wateja.</p>
        </div>
      </section>
    </>
  );
}
