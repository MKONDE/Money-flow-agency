import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) redirect("/login?message=setup_required");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: agent }] = await Promise.all([
    supabase.from("profiles").select("full_name,phone,role").eq("id", user.id).maybeSingle(),
    supabase.from("agent_profiles").select("id").eq("user_id", user.id).maybeSingle(),
  ]);
  if (profile?.role === "super_admin") redirect("/admin");
  if (agent) redirect("/agent");
  if (profile?.role !== "customer") redirect("/login?message=account_role_unavailable");

  // support_tickets has requester_id ownership RLS in the foundation migration.
  const { data: tickets, error } = await supabase.from("support_tickets")
    .select("id,reference_code,subject,status,created_at")
    .eq("requester_id", user.id).order("created_at", { ascending: false }).limit(20);

  const details = user.user_metadata ?? {};
  const modules = [
    ["My Requests", "/my-requests", "View service requests and their progress."],
    ["Transactions", "/transactions", "Open the existing tracking-only transaction reference page."],
    ["Transaction Status", "/transactions", "Track a reference without initiating a payment."],
    ["Disputes", "/transactions", "Dispute access depends on the existing request/transaction record."],
    ["Notifications", "/help", "System notices and support updates."],
    ["Help & Support", "/help", "Contact MFA support and review help information."],
    ["Account Settings", "/customer/settings", "Review customer profile details and account access."],
  ];
  return <section className="content-section"><div className="container">
    <div className="section-kicker">CUSTOMER PORTAL</div><h1 style={{fontSize:42}}>Welcome, {profile.full_name || details.full_name || "Customer"}</h1>
    <p className="form-note">Your private Money Flow Agency customer workspace. MFA provides service coordination and tracking only; it does not hold funds or execute payments.</p>
    <div className="portal-grid" style={{marginTop:24}}>
      <div className="portal-tile"><strong>Account type</strong><span>Customer</span></div>
      <div className="portal-tile"><strong>Email</strong><span>{user.email}</span></div>
      <div className="portal-tile"><strong>Phone</strong><span>{profile.phone || details.phone || "Not provided"}</span></div>
      <div className="portal-tile"><strong>Location</strong><span>{[details.city, details.country].filter(Boolean).join(", ") || "Not provided"}</span></div>
    </div>
    <div className="portal-grid" style={{marginTop:20}}>
      {modules.map(([title, href, description]) => <Link className="portal-tile" href={href} key={title}><strong>{title}</strong><span>{description}</span><span className="text-link">Open →</span></Link>)}
    </div>
    <div className="content-card" style={{marginTop:22}}><h2 style={{fontSize:24}}>Support requests</h2>
      {error ? <p className="form-note">Support history is temporarily unavailable. No private data is displayed.</p> : tickets?.length ? tickets.map(ticket => <div className="portal-tile" key={ticket.id} style={{marginTop:10}}><strong>{ticket.subject}</strong><span>{ticket.reference_code} · {ticket.status.replaceAll("_"," ")}</span><small>{new Date(ticket.created_at).toLocaleString()}</small></div>) : <p className="form-note">No support requests have been recorded for this account yet.</p>}
      <p className="form-note" style={{marginTop:12}}>Requests and transaction records not yet confirmed as customer-owned in the live database are intentionally not queried here.</p>
    </div>
  </div></section>;
}
