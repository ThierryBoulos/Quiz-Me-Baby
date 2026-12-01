#!/bin/bash
# THE NIGHT'S FULL CHECK, ONE PART AT A TIME (1 Dec, the owner: "change it to one phone size at a time so a machine
# restart can't stop it halfway"). Each run does the next part not yet done tonight and stops, so each part is one
# short job; after a restart, run it again and it picks up where it stopped. The parts, in order:
#   test (npm test), tv (every TV screen), sizes (TVs, laptops, browser windows), then the phones one size at a time:
#   galaxy (360 wide), iphone (393), promax (440), sideways (852 by 340); each phone part covers every setup, with a
#   TV and with none.
#   scripts/night.sh          the next part (prints "all done" when there's none left)
#   scripts/night.sh status   what's done tonight
# Reports: sim/.out/night/<date>/ (never committed): <part>.log, and the screen check's report.txt for each part.
# "Tonight" is the Dubai date the night started on (before noon counts as the night before).
cd "$(dirname "$0")/.." || exit 1
day=$(TZ=Asia/Dubai date -d "-12 hours" +%F)
dir=sim/.out/night/$day; mkdir -p "$dir"
PARTS="test tv sizes galaxy iphone promax sideways"
if [ "$1" = "status" ]; then for p in $PARTS; do [ -f "$dir/$p.done" ] && echo "$p: $(cat "$dir/$p.done")" || echo "$p: not yet"; done; exit 0; fi
for p in $PARTS; do
  [ -f "$dir/$p.done" ] && continue
  echo "$p start $(date -u +%T)"
  case $p in
    test) npm test > "$dir/$p.log" 2>&1; code=$?; line=$([ $code = 0 ] && echo "passed" || echo "FAILED (exit $code)") ;;
    tv|sizes) npm run screens -- $p > "$dir/$p.log" 2>&1; code=$? ;;
    *) SCREENS_PHONES=$p npm run screens -- phones > "$dir/$p.log" 2>&1; code=$? ;;
  esac
  git checkout -- tsconfig.json 2>/dev/null
  if [ $p != test ]; then cp sim/.out/screens/report.txt "$dir/$p.report.txt" 2>/dev/null
    line="$(grep -E 'screens checked, ' "$dir/$p.log" | tail -1)"; [ -z "$line" ] && line="STOPPED (exit $code), see $p.log"; fi
  # a part that stopped part-way isn't marked done, so the next run tries it again
  if [ $p = test ] || grep -qE 'screens checked, ' "$dir/$p.log"; then echo "$line" > "$dir/$p.done"; fi
  echo "$p: $line"
  exit 0
done
echo "all done"
