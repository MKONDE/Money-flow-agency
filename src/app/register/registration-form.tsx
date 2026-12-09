"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function CustomerRegistrationForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm_password") ?? "");
    if (password.length < 10) { setError("Password must contain at least 10 characters."); setBusy(false); return; }
    if (password !== confirm) { setError("Passwords do not match."); setBusy(false); return; }
    if (form.get("terms") !== "on") { setError("Please accept the Terms and Privacy Policy."); setBusy(false); return; }

    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { data, error: signupError } = await supabase.auth.signUp({
        email: String(form.get("email")).trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/customer`,
          // Profile attributes only. Role/agent/admin privileges are assigned by trusted database workflows.
          data: {
            account_type: "customer",
            full_name: String(form.get("full_name")).trim(),
            phone: String(form.get("phone")).trim(),
            country: String(form.get("country")).trim(),
            city: String(form.get("city")).trim(),
          },
        },
      });
      if (signupError) throw signupError;
      if (data.session) {
        router.replace("/customer");
        router.refresh();
      } else {
        setMessage("Registration submitted. Check your email to confirm your account, then sign in to open your Customer Dashboard.");
        formElement.reset();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Registration could not be completed.");
    } finally { setBusy(false); }
  }

  return <form className="content-card" onSubmit={submit}>
    <div className="form-grid">
      <div className="field"><label htmlFor="full_name">Full Name *</label><input id="full_name" name="full_name" required maxLength={120} autoComplete="name"/></div>
      <div className="field"><label htmlFor="email">Email *</label><input id="email" name="email" type="email" required autoComplete="email"/></div>
      <div className="field"><label htmlFor="phone">Phone Number *</label><input id="phone" name="phone" required autoComplete="tel"/></div>
      <div className="field"><label htmlFor="country">Country *</label><input id="country" name="country" required autoComplete="country-name"/></div>
      <div className="field"><label htmlFor="city">City *</label><input id="city" name="city" required autoComplete="address-level2"/></div>
      <div className="field"><label htmlFor="password">Password *</label><input id="password" name="password" type="password" minLength={10} required autoComplete="new-password"/><span className="form-note">At least 10 characters.</span></div>
      <div className="field"><label htmlFor="confirm_password">Confirm Password *</label><input id="confirm_password" name="confirm_password" type="password" minLength={10} required autoComplete="new-password"/></div>
    </div>
    <label className="check-option" style={{marginTop:20,alignItems:"flex-start"}}><input type="checkbox" name="terms" required/> I accept the <Link className="text-link" href="/terms">Terms</Link> and <Link className="text-link" href="/privacy">Privacy Policy</Link>.</label>
    <p className="form-note" style={{marginTop:14}}>Customer registration does not create an Agent or Super Admin account. Agent status and administrator permissions can only be granted through separate authorized review procedures.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {message && <p className="form-success" role="status">{message}</p>}
    <button className="button form-submit" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create Customer Account"} <span>→</span></button>
  </form>;
}
