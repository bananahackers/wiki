#!/usr/bin/env bash
# usage: apply_plan.sh PLAN_TSV DBDIR
# Applies the trust plan written by build_trust.py to a copy of a KaiOS profile.
# DBDIR must hold cert9.db AND key4.db from the same profile: NSS signs trust settings
# in key4.db, and the phone ignores trust entries whose signature is missing.
# Empty trust slots become "p" (explicitly distrusted), which overrides the phone's
# outdated built-in roots; an empty slot alone would leave the built-in trust in place.
# Needs certutil from the NSS tools. Exits non-zero if nothing was applied or anything failed.
set -euo pipefail
plan=$1; db=$2
command -v certutil >/dev/null || { echo "certutil not found: install the NSS tools" >&2; exit 1; }
[ -f "$db/cert9.db" ] && [ -f "$db/key4.db" ] || { echo "$db must contain cert9.db and key4.db" >&2; exit 1; }
ok=0; fail=0
while IFS=$'\t' read -r pem trust label reason; do
  IFS=, read -r ssl mail _ <<<"$trust,"
  t="${ssl:-p},${mail:-p},p"
  # </dev/null: certutil must not read the plan as input if it ever asks a question
  if certutil -A -d "sql:$db" -n "$label" -t "$t" -i "$pem" </dev/null; then ok=$((ok+1))
  else fail=$((fail+1)); echo "FAIL: $label" >&2; fi
done <"$plan"
echo "applied=$ok failed=$fail"
[ "$ok" -gt 0 ] && [ "$fail" -eq 0 ]
