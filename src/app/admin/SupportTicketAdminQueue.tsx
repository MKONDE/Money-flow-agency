"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Ticket = { id: string; reference_code: string; subject: string; description: string; status: string; created_at: string; requester_id: string | null };

const statuses = ["new", "assigned", "in_progress", "resolved", "closed"];

export default function SupportTicketAdminQueue({ initial }: { initial: Ticket[] }) {
  const [rows, setRows] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  async function save(ticket: Ticket) {
    setBusy(ticket.id);
    setNotice("");
    try {
      const next = drafts[ticket.id] ?? ticket.status;
      const { data, error } = await createClient().from("support_tickets")
        .update({ status: next })
        .eq("id", ticket.id)
        .select("id,status")
        .single();
      if (error) throw error;
      setRows(old => old.map(row => row.id === ticket.id ? { ...row, status: data.status } : row));
      setNotice("Hali ya ombi imehifadhiwa.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Imeshindikana kuhifadhi hali ya ombi.");
    } finally {
      setBusy("");
    }
  }

  if (!rows.length) return <p className="form-note">Hakuna maombi mapya ya msaada.</p>;

  return (
    <div>
      {notice && <p className="form-note" role="status">{notice}</p>}
      {rows.map(ticket => (
        <article className="content-card" key={ticket.id} style={{ marginTop: 12 }}>
          <strong>{ticket.subject}</strong>
          <p className="form-note">{ticket.reference_code} · {new Date(ticket.created_at).toLocaleString()}</p>
          <p>{ticket.description}</p>
          <p className="form-note">Requester account: {ticket.requester_id ?? "Account unavailable"}</p>
          <div className="form-grid">
            <div className="field">
              <label htmlFor={"ticket-status-" + ticket.id}>Hali ya ombi</label>
              <select id={"ticket-status-" + ticket.id} value={drafts[ticket.id] ?? ticket.status} onChange={event => setDrafts(old => ({ ...old, [ticket.id]: event.target.value }))}>
                {statuses.map(status => <option key={status} value={status}>{status.replaceAll("_", " ").toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          <button className="button button-small" type="button" disabled={!!busy} onClick={() => save(ticket)} style={{ marginTop: 12 }}>
            {busy === ticket.id ? "Inahifadhi..." : "Hifadhi hali"}
          </button>
        </article>
      ))}
    </div>
  );
}
