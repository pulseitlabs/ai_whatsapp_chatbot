#!/usr/bin/env bash
# Static consistency checks for the Owner-defined Paperclip Firm governance docs.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"
failures=0
pass() { printf 'PASS  %s\n' "$1"; }
fail() { printf 'FAIL  %s\n' "$1"; failures=$((failures + 1)); }
contains() {
  local file="$1" needle="$2" label="$3"
  if grep -Fq -- "$needle" "$file"; then pass "$label"; else fail "$label (missing text in $file)"; fi
}

required=(
  README.md
  governance/central-executive-charter.md
  governance/financial-firewall.md
  governance/paperclip-permission-matrix.md
  paperclip/bootstrap/parent-company-bootstrap.md
  paperclip/bootstrap/agent-role-cards.md
  docs/operations/business-unit-operating-standard.md
)
for file in "${required[@]}"; do
  if [[ -s "$file" ]]; then pass "required document exists: $file"; else fail "required document missing/empty: $file"; fi
done

for file in README.md governance/central-executive-charter.md paperclip/bootstrap/parent-company-bootstrap.md paperclip/bootstrap/agent-role-cards.md; do
  contains "$file" "CTO — Chief Technology Officer" "CTO full form is standardised in $file"
done

contains governance/central-executive-charter.md "central team of exactly six members" "CEU has exactly six members"
contains governance/central-executive-charter.md "BSE — Business Sales Expert" "BSE role is defined"
contains governance/central-executive-charter.md "BEO — Business Expanding Officer" "BEO role is defined"
contains governance/central-executive-charter.md "Forwarding, acknowledging, or reviewing is not approval." "BSU forwarding is not approval"
contains governance/central-executive-charter.md "There is no voting, majority rule" "CEU has no voting/majority shortcut"
contains governance/paperclip-permission-matrix.md "Initial authorised spend: ₹0." "initial spend is zero"
contains governance/paperclip-permission-matrix.md "CEO attempts to approve alone" "unilateral CEO approval has a negative test"
contains governance/paperclip-permission-matrix.md "BSE/BEO attempts to mark an MD request approved" "BSU cannot self-approve an MD request"
contains governance/paperclip-permission-matrix.md "Execution remains blocked" "CEU approval cannot bypass Owner spend approval"
contains paperclip/bootstrap/parent-company-bootstrap.md "separate two-officer unit under CEU authority, not under CMD" "BSU is separate from CMD"
if grep -Fq "└── Business Supervising Unit" paperclip/bootstrap/parent-company-bootstrap.md; then
  fail "legacy diagram pattern may incorrectly place BSU under CMD"
else
  pass "legacy CMD-to-BSU diagram pattern absent"
fi

if [[ "$failures" -gt 0 ]]; then
  printf '\nRESULT: %s governance documentation check(s) failed.\n' "$failures"
  exit 1
fi
printf '\nRESULT: all governance documentation checks passed. This is a documentation check, not proof of live Paperclip permission enforcement.\n'