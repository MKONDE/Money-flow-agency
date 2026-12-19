#!/usr/bin/env python3
"""Static tests for the MFA AAL2 policy draft; never connects to Supabase."""
from pathlib import Path
import re
import sys

try:
    from pglast import parse_sql
except ImportError as exc:
    raise SystemExit("Missing pglast. Install it with: python -m pip install pglast") from exc

sql_path = Path("docs/MFA_AAL2_PRIVILEGED_ACCESS_REMEDIATION_DRAFT_V1.sql")
if not sql_path.exists():
    raise SystemExit(f"Missing policy draft: {sql_path}")

sql = sql_path.read_text(encoding="utf-8")
try:
    statements = parse_sql(sql)
except Exception as exc:
    raise SystemExit(f"Policy draft PostgreSQL parse failed: {exc}") from exc

# This is deliberately a policy-only fixture, never a deployable migration.
normalized = re.sub(r"\s+", " ", re.sub(r"--[^\n]*", " ", sql)).strip().lower()
if re.search(r"\b(alter\s+table|create\s+table|drop\s+table|insert\s+into|update\s+[a-z_]+\s+set|delete\s+from|grant\s|revoke\s|create\s+function|drop\s+function)\b", normalized):
    raise SystemExit("Draft contains a non-policy database mutation; review required.")

expected = {
    "agent_profiles_admin_or_owner_read",
    "agent_listings_admin_all",
    "agent_listings_read_published",
    "verification_admin_insert",
    "verification_admin_read",
    "audit_admin_read",
    "partners_admin_all",
    "confirmations_admin_all",
    "confirmations_participant_read",
    "partner_services_admin_all",
    "partner_services_read_enabled",
    "payment_partners_admin_all",
    "payment_partners_read_approved",
    "profiles_read_self_or_admin",
    "receipts_admin_all",
    "receipts_participant_read",
    "disputes_admin_update",
    "disputes_participant_read",
    "request_events_admin_all",
    "request_events_visible_participants",
    "service_requests_admin_update",
    "service_requests_customer_read",
    "tickets_admin_update",
    "tickets_requester_read",
}

created = re.findall(
    r"create\s+policy\s+([a-z_]+)\s+on\s+public\.[a-z_]+(.*?);",
    re.sub(r"--[^\n]*", " ", sql),
    flags=re.IGNORECASE | re.DOTALL,
)
actual = {name.lower() for name, _ in created}
if actual != expected:
    missing = sorted(expected - actual)
    extra = sorted(actual - expected)
    raise SystemExit(f"Policy inventory mismatch. Missing={missing}; extra={extra}")

for name, body in created:
    body = body.lower()
    if "auth.jwt()" not in body or "aal2" not in body:
        raise SystemExit(f"{name}: missing AAL2 predicate")
    if "private.current_mfa_role()" not in body or "super_admin" not in body:
        raise SystemExit(f"{name}: missing Super Admin role predicate")

# Preserve independent self/participant/public visibility branches.
for name in (
    "agent_profiles_admin_or_owner_read",
    "agent_listings_read_published",
    "confirmations_participant_read",
    "payment_partners_read_approved",
    "profiles_read_self_or_admin",
    "receipts_participant_read",
    "disputes_participant_read",
    "request_events_visible_participants",
    "service_requests_customer_read",
    "tickets_requester_read",
):
    body = next(body for policy, body in created if policy.lower() == name)
    if "auth.uid()" not in body:
        raise SystemExit(f"{name}: expected self/participant access branch was lost")

# Enabled partner services are intentionally visible to signed-in users;
# this catalogue branch is enabled=true, not an auth.uid() owner branch.
partner_services_body = next(
    body for policy, body in created if policy.lower() == "partner_services_read_enabled"
).lower()
if not re.search(r"\benabled\s*=\s*true\b", partner_services_body):
    raise SystemExit("partner_services_read_enabled: expected enabled-service visibility branch was lost")

payment_partners_body = next(
    body for policy, body in created if policy.lower() == "payment_partners_read_approved"
).lower()
if not re.search(r"\bapproval_status\s*=\s*'approved'", payment_partners_body):
    raise SystemExit("payment_partners_read_approved: expected approved-partner visibility branch was lost")

print(f"MFA AAL2 policy draft tests passed: {len(statements)} SQL statements parsed; {len(created)} policies checked; no non-policy mutations.")
