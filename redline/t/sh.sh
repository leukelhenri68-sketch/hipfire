#!/bin/sh
# sh.sh "N kurs wetter q ausdruck" ... : bis zu zwei Rennbilder gleichzeitig, endet sobald alle da sind (wetter: 0 Tag, 1 Nacht, 2 Regen, 3 Regennacht)
cd "$(dirname "$0")"; O=/tmp/claude-0/s/316813307410/scratchpad; [ -f $O/pids ] && kill $(cat $O/pids) 2>/dev/null; rm -f $O/pids $O/s_*.txt; n=0
for a in "$@"; do set -- $a; rm -f $O/g_$1*.png; N=$1 NIGHT=$3 timeout 110 node g1.js $2 ${M:-race} $4 ${B:-1280} ${H:-720} "$5" 1 > $O/s_$1.txt 2>&1 & echo $! >> $O/pids; done
i=0; while [ $i -lt ${T:-55} ]; do sleep 1; i=$((i+1)); l=0; for p in $(cat $O/pids); do kill -0 $p 2>/dev/null && l=1; done; [ $l = 0 ] && break; done; echo "$i s"; grep -hv "GPU\|useProgram" $O/s_*.txt | cut -c1-400 | sort | uniq -c | tail -12
