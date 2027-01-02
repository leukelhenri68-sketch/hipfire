#!/bin/sh
# Schnelle Ansicht: gr.sh name "blicke" q spalten → $O/c.png
cd "$(dirname "$0")/.."; timeout ${Z:-280} node t/wildbild.js $1 "$2" ${3:-2} 2>&1 | grep -v "GL Driver\|404\|^$1" | cut -c1-1500 | head -${M:-14}; n=$(echo "$2" | tr ';' '\n' | wc -l); F=""; for i in $(seq 1 $n); do F="$F $O/$1$i.png"; done; python3 $O/mk.py $O/c.png $F
