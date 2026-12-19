#!/bin/bash
# seen.sh — shared seen-list so parallel sessions never apply to the same job twice.
# RUNS ON: your Mac/Linux shell (not a web page). One file for all platforms: $JOB_APPLY_DATA/state/seen.tsv
#
#   bash seen.sh check       <platform> <job-id|-> "<company>" "<role>"   exit 0 = FREE, exit 1 = SEEN (prints why)
#   bash seen.sh claim       <platform> <job-id|-> "<company>" "<role>"   run right BEFORE applying. exit 0 = yours, exit 1 = someone has it
#   bash seen.sh applied     <platform> <job-id|-> "<company>" "<role>"   run only after the SITE confirms
#   bash seen.sh unconfirmed <platform> <job-id|-> "<company>" "<role>"   submitted but no proof seen (blocks re-applying)
#   bash seen.sh skipped     <platform> <job-id|-> "<company>" "<role>"   read and rejected (so no session re-reads it)
#   bash seen.sh needs       <platform> <job-id|-> "<company>" "<role>"   left for candidate review (needs-action.md)
#   bash seen.sh release     <platform> <job-id|-> "<company>" "<role>"   claimed but not sent (error, cap, stuck)
#   bash seen.sh key         "<company>" "<role>"                         show the dedupe key
#
# Every write is ONE append of ONE short line (O_APPEND is atomic for short lines), so sessions cannot corrupt it.
# "Same job" = same platform+id, OR same company+role key on ANY platform (applied, or claimed in the last 2 hours).
set -u
ROOT="$(cd -P "$(dirname "$0")/../.." && pwd -P)"
if [ -n "${JOB_APPLY_DATA:-}" ]; then
  DATA_DIR="$JOB_APPLY_DATA"
elif [ -f "$HOME/.config/job-apply/data-dir" ]; then
  DATA_DIR="$(cat "$HOME/.config/job-apply/data-dir")"
else
  DATA_DIR="$ROOT/my-data"
fi
mkdir -p "$DATA_DIR/state"
F="$DATA_DIR/state/seen.tsv"
touch "$F"

norm_company() { printf '%s' "$1" | perl -pe '$_=lc; s/\([^)]*\)//g; s/[^a-z0-9 ]+/ /g; s/\b(pvt|private|ltd|limited|inc|llp|llc|corp|corporation|india|technologies|technology|tech|solutions|software|services|systems|consulting|global|group|labs|lab|the)\b//g; s/ +//g'; }
norm_role() { printf '%s' "$1" | perl -pe '$_=lc; s/\([^)]*\)//g; s/generative ai|gen ai|gen-ai/genai/g; s/full[ -]?stack/fullstack/g; s/back[ -]?end/backend/g; s/front[ -]?end/frontend/g; s/node\.?js/node/g; s/react\.?js/react/g; s/artificial intelligence/ai/g; s/developer|programmer/engineer/g; s/[^a-z0-9 ]+/ /g; s/\b(senior|sr|junior|jr|lead|staff|associate|i|ii|iii|iv|1|2|3|sde|software|development|immediate|joiners?|hiring|for|with|and|the|a|an|of|in)\b//g; $_=join(" ", sort keys %{{map {$_=>1} split}})'; }
key() { printf '%s|%s' "$(norm_company "$1")" "$(norm_role "$2")"; }

cmd="${1:-}"
if [ "$cmd" = "key" ]; then key "$2" "$3"; echo; exit 0; fi
if [ $# -lt 5 ]; then sed -n '2,14p' "$0"; exit 2; fi
plat="$2"; id="$3"; company="$4"; role="$5"
K="$(key "$company" "$role")"
now="$(date +%s)"; iso="$(date '+%Y-%m-%d %H:%M')"
clean() { printf '%s' "$1" | tr '\t\n' '  '; }

# prints the lines that make this job SEEN (ignores our own token when given)
seen_lines() {
  awk -F'\t' -v plat="$plat" -v id="$id" -v k="$K" -v now="$now" -v me="${1:-}" '
    $9 != "" && $9 != "seed" && $9 == me { next }
    # a release cancels: the claim with the same token, or (no token) earlier claims on the same platform + key / id
    $2 == "release" { if ($9 != "") relTok[$9] = 1; else { relKey[$3 SUBSEP $6] = NR; if ($4 != "-") relId[$3 SUBSEP $4] = NR } ; next }
    { line[NR] = $0; st[NR] = $2; pl[NR] = $3; jid[NR] = $4; ky[NR] = $6; tok[NR] = $9; ts[NR] = $1 }
    END {
      for (i = 1; i <= NR; i++) { if (!(i in line)) continue
        gone = (tok[i] in relTok) || (relKey[pl[i] SUBSEP ky[i]] > i) || (jid[i] != "-" && relId[pl[i] SUBSEP jid[i]] > i)
        fresh = (st[i] == "claim" && now - ts[i] < 7200 && !gone)
        hit = 0
        if (id != "-" && jid[i] == id && pl[i] == plat && (st[i] != "claim" || fresh)) hit = 1
        okk = (k !~ /^\|/ && k !~ /\|$/)
        if (ky[i] == k && okk && (st[i] == "applied" || st[i] == "unconfirmed" || fresh)) hit = 1
        if (ky[i] == k && okk && pl[i] == plat && (st[i] == "skipped" || st[i] == "needs")) hit = 1
        if (hit) print line[i]
      }
    }' "$F"
}
append() { printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$now" "$1" "$plat" "$id" "$iso" "$K" "$(clean "$company")" "$(clean "$role")" "${2:-}" >> "$F"; }

case "$cmd" in
  check)
    hits="$(seen_lines)"; if [ -n "$hits" ]; then echo "SEEN"; echo "$hits" | cut -f2-8 | head -3; exit 1; fi
    echo "FREE  key=$K"; exit 0 ;;
  claim)
    hits="$(seen_lines)"; if [ -n "$hits" ]; then echo "SEEN — do not apply"; echo "$hits" | cut -f2-8 | head -3; exit 1; fi
    tok="$plat.$$.$RANDOM"; append claim "$tok"; sleep 1
    # someone else may have claimed in the same second: the EARLIEST live claim for this key wins
    first="$(awk -F'\t' -v k="$K" -v plat="$plat" -v id="$id" -v now="$now" '
      $2=="release" { if ($9 != "") rt[$9]=1; else rk[$3 SUBSEP $6]=NR; next }
      $2=="claim" && ($6==k || ($4==id && id!="-" && $3==plat)) && now-$1<7200 { n++; t[n]=$9; p[n]=$3; kk[n]=$6; ln[n]=NR }
      END { for (i=1;i<=n;i++) if (!(t[i] in rt) && !(rk[p[i] SUBSEP kk[i]] > ln[i])) { print t[i]; exit } }' "$F")"
    if [ "$first" != "$tok" ]; then append release "$tok"; echo "LOST — another session claimed it first; do not apply"; exit 1; fi
    echo "CLAIMED  key=$K  (now apply; then run: applied / release)"; exit 0 ;;
  applied|unconfirmed|skipped|needs|release)
    append "$cmd" ""; echo "logged $cmd  key=$K"; exit 0 ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
