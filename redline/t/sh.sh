#!/bin/sh
# sh.sh "N kurs nacht q ausdruck" … : bis zu zwei Rennbilder gleichzeitig, wartet höchstens 58 s
cd "$(dirname "$0")"; O=/tmp/claude-0/s/316813307410/scratchpad; for a in "$@"; do set -- $a; rm -f $O/g_$1*.png; (N=$1 NIGHT=$3 timeout 110 node g1.js $2 race $4 1280 720 "$5" 1 > $O/s_$1.txt 2>&1 &); done; sleep ${T:-56}; for a in "$@"; do :; done; grep -hv GPU $O/s_*.txt | cut -c1-600 | sort | uniq -c | tail -12; ls $O/g_*.png
