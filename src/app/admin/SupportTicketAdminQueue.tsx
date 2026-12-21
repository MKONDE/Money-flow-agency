"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Ticket = { id: string; reference_code: string; subject: string; description: string; status: string; created_at: string; requester_id: string | null; assigned_to: string | null };
type Agent = { user_id: string; brand_name: string; country_code: string; city: string | null };

const statuses = ["new", "assigned", "in_progress", "resolved", "closed"];
const allowedNext: Record<string, string[]> = {
  new: ["new", "assigned", "in_progress", "closed"],
  assigned: ["assigned", "in_progress", "resolved", "closed"],
  in_progress: ["in_progress", "resolved", "closed"],
  resolved: ["resolved", "closed"],
  closed: ["closed"],
};

export default function SupportTicketAdminQueue({ initial, agents }: { initial: Ticket[]; agents: Agent[] }) {
  const [rows, setRows] = useState(initial);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");

  async function save(ticket: Ticket) {
    setBusy(ticket.id);
    setNotice("");
    try {
      const next = drafts[ticket.id] ?? ticket.status;
      const assignee = assignments[ticket.id] ?? ticket.assigned_to ?? "";
      if (!allowedNext[ticket.status]?.includes(next)) throw new Error("Mabadiliko hayo ya hali hayaruhusiwi kutoka hatua ya sasa.");
      if (next === "assigned" && !assignee) throw new Error("Chagua wakala aliyethibitishwa kabla ya kuweka ombi kuwa assigned.");
      const { data, error } = await createClient().from("support_tickets")
        .update({ status: next, assigned_to: assignee || null })
        .eq("id", ticket.id)
        .select("id,status,assigned_to")
        .single();
      if (error) throw error;
      setRows(old => old.map(row => row.id === ticket.id ? { ...row, status: data.status, assigned_to: data.assigned_to } : row));
      setNotice("Hali na mgao wa ombi vimehifadhiwa.");
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : "Imeshindikana kuhifadhi ombi.");
    } finally {
      setBusy("");
    }
  }

  if (!rows.length) return <p className="form-note">Hakuna maombi ya msaada kwa sasa.</p>;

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
                {statuses.filter(status => allowedNext[ticket.status]?.includes(status)).map(status => <option key={status} value={status}>{status.replaceAll("_", " ").toUpperCase()}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor={"ticket-agent-" + ticket.id}>Wakala wa support aliyepewa</label>
              <select id={"ticket-agent-" + ticket.id} value={assignments[ticket.id] ?? ticket.assigned_to ?? ""} onChange={event => setAssignments(old => ({ ...old, [ticket.id]: event.target.value }))}>
                <option value="">Hakuna aliyepangiwa</option>
                {agents.map(agent => <option key={agent.user_id} value={agent.user_id}>{agent.brand_name} · {agent.country_code}{agent.city ? " · " + agent.city : ""}</option>)}
              </select>
            </div>
          </div>
          <button className="button button-small" type="button" disabled={!!busy} onClick={() => save(ticket)} style={{ marginTop: 12 }}>
            {busy === ticket.id ? "Inahifadhi..." : "Hifadhi mabadiliko"}
          </button>
        </article>
      ))}
    </div>
  );
}
