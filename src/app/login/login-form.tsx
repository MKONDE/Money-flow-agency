"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(form.get("email")).trim().toLowerCase(),
        password: String(form.get("password")),
      });
      if (authError) throw authError;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Could not verify your session.");

      const [{ data: profile }, { data: agent }] = await Promise.all([
        supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
        supabase.from("agent_profiles").select("id").eq("user_id", user.id).maybeSingle(),
      ]);
      if (profile?.role === "super_admin") {
        router.replace("/admin"); // The server requires AAL2 before showing admin data/actions.
      } else if (profile?.role === "verified_agent" || profile?.role === "pending_agent" || agent) {
        router.replace("/agent");
      } else if (profile?.role === "customer") {
        router.replace("/customer");
      } else {
        await supabase.auth.signOut();
        throw new Error("This account has no valid MFA role. Contact support.");
      }
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally { setBusy(false); }
  }

  return <form className="content-card" onSubmit={submit}>
    <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required autoComplete="email"/></div>
    <div className="field" style={{marginTop:16}}><label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password"/></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button form-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span>→</span></button>
  </form>;
}
