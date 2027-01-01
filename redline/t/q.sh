#!/bin/sh
# q.sh: Warteschlange mit zwei Spuren. Jede Zeile von stdin ist ein Befehl; Ausgabe je Zeile nach t_<n>.txt
O=/tmp/claude-0/s/316813307410/scratchpad; cd "$(dirname "$0")"; n=0; while IFS= read -r l; do n=$((n+1)); printf '%s\0' "{ echo '== $n'; timeout 280 sh -c '$l'; echo \"Ende \$?\"; } > $O/t_$n.txt 2>&1"; done | xargs -0 -P 2 -I{} sh -c '{}'; echo fertig > $O/t_ende.txt
