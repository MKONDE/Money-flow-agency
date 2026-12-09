import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CustomerSettingsPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) redirect("/login?message=setup_required");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,phone,role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "customer") redirect(profile?.role === "super_admin" ? "/admin" : "/login?message=account_role_unavailable");
  return <section className="content-section"><div className="container form-shell"><div className="section-kicker">ACCOUNT SETTINGS</div><h1 style={{fontSize:38}}>Customer account</h1><div className="content-card"><p><strong>Name:</strong> {profile.full_name || user.user_metadata?.full_name || "—"}</p><p><strong>Email:</strong> {user.email || "—"}</p><p><strong>Phone:</strong> {profile.phone || user.user_metadata?.phone || "—"}</p><p><strong>Country:</strong> {user.user_metadata?.country || "—"}</p><p><strong>City:</strong> {user.user_metadata?.city || "—"}</p><p className="form-note">For security, role changes and privileged account updates are not available from customer settings.</p></div></div></section>;
}
