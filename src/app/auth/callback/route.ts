import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedNext = searchParams.get("next") ?? "";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const [{ data: profile }, { data: agent }] = await Promise.all([
          supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
          supabase.from("agent_profiles").select("id").eq("user_id", user.id).maybeSingle(),
        ]);
        let destination = "";
        if (profile?.role === "super_admin") destination = "/admin";
        else if (profile?.role === "customer" && !agent) destination = "/customer";
        else if ((profile?.role === "verified_agent" || profile?.role === "pending_agent" || agent) && agent) destination = "/agent";

        // Ignore arbitrary next URLs; the role and server-side route guard choose the portal.
        if (destination && (!requestedNext || requestedNext === destination)) {
          return NextResponse.redirect(new URL(destination, origin));
        }
        if (destination) return NextResponse.redirect(new URL(destination, origin));
      }
      await supabase.auth.signOut();
    }
  }
  return NextResponse.redirect(new URL("/login?message=confirmation_failed", origin));
}
