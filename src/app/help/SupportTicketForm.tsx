"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SupportTicketForm() {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setReference("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Tafadhali ingia kwenye akaunti yako tena.");
      const code = "MFA-SUP-" + crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
      const { error: insertError } = await supabase.from("support_tickets").insert({
        reference_code: code,
        requester_id: user.id,
        subject: subject.trim(),
        description: description.trim(),
        status: "new",
      });
      if (insertError) throw insertError;
      setReference(code);
      setSubject("");
      setDescription("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ombi halikuhifadhiwa. Jaribu tena.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="content-card">
      <h2 style={{ fontSize: 24 }}>Fungua ombi la msaada</h2>
      <p className="form-note">Ombi lako litahifadhiwa kwenye akaunti yako na kupewa namba halisi ya ufuatiliaji. Usitume PIN, OTP, nenosiri au taarifa za siri za benki.</p>
      {reference && <p className="form-note" role="status">Ombi limepokelewa. Namba yako ya ufuatiliaji: <strong>{reference}</strong>. Hifadhi namba hii.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="support-subject">Mada ya ombi</label>
          <input id="support-subject" required minLength={4} maxLength={120} value={subject} onChange={event => setSubject(event.target.value)} placeholder="Mfano: Usaidizi wa akaunti" />
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label htmlFor="support-description">Eleza unachohitaji</label>
          <textarea id="support-description" required minLength={10} maxLength={4000} rows={6} value={description} onChange={event => setDescription(event.target.value)} placeholder="Andika maelezo ya ombi lako..." />
        </div>
        <button className="button" type="submit" disabled={busy} style={{ marginTop: 16 }}>{busy ? "Inahifadhi..." : "Tuma ombi"}</button>
      </form>
    </div>
  );
}
