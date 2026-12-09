import { redirect } from "next/navigation";

// The former service_requests page only created DEMO_ONLY rows. It is intentionally
// disabled until a real, non-simulated customer request workflow is designed and secured.
export default function MyRequestsPage() {
  redirect("/help?topic=service-requests");
}