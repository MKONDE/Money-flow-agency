import { redirect } from "next/navigation";

// Bank transfer execution is not an MFA capability. The former page only
// generated a fake DEMO receipt and is intentionally disabled.
export default function BankTransferPage() {
  redirect("/services?notice=bank-transfer-unavailable");
}
