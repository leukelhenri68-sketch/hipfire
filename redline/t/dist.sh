#!/bin/sh
# Eigenständige Fassung für die Veröffentlichung: dist.sh zielordner dateiliste
set -e; D=$1; L=$2; R=$(cd "$(dirname "$0")/../.." && pwd); mkdir -p "$D"; cd "$R"
sed 's#^/##' "$L" | grep -E '^(a|fonts)/' | while read -r f; do mkdir -p "$D/$(dirname "$f")"; cp "$f" "$D/$f"; done
cp three.min.js props.js favicon.png "$D/"; cp redline/*.js "$D/"; mkdir -p "$D/m" "$D/fonts"; for n in car; do python3 -c "import base64,json,sys;json.dump([{'b':base64.b64encode(open(sys.argv[2],'rb').read()).decode()}],open(sys.argv[1],'w'))" "$D/m/$n.json" redline/m/$n.bin; rm -f "$D/m/$n.bin"; done; cp fonts/sc5-latin.woff2 fonts/sc7-latin.woff2 fonts/sc8i-latin.woff2 fonts/sc5-latin-ext.woff2 fonts/sc7-latin-ext.woff2 fonts/sc8i-latin-ext.woff2 fonts/sso-latin.woff2 "$D/fonts/"
sed -e 's#\.\./#./#g' -e "s#<script src=\"./three.min.js\"></script>#<script>window.RR_A='a/';window.RR_J=1</script>\n&#" redline/index.html > "$D/index.html"
