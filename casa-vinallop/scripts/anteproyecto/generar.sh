#!/usr/bin/env bash
# Anteproyecto para el arquitecto: regenera el PDF con los datos actuales del modelo, la gestión,
# los pendientes, la memoria de calidades y las fotos de obra.
#   bash scripts/anteproyecto/generar.sh [--renders] [fecha dd/mm/aaaa]
#   --renders  vuelve a sacar los renders de día (≈8 min; hace falta `npx vite build` antes)
# Salida: anteproyecto/salida/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf y Planos-y-renders-A3-Casa-Vinallop-Lo-Moli.pdf (no se sube al repositorio).
set -euo pipefail
cd "$(dirname "$0")/../.."
RAIZ="$PWD"; DIR="$RAIZ/scripts/anteproyecto"; OUT="$RAIZ/anteproyecto/salida"
RENDERS=0; FECHA="$(date +%d/%m/%Y)"
for a in "$@"; do if [ "$a" = "--renders" ]; then RENDERS=1; else FECHA="$a"; fi; done
mkdir -p "$OUT"
if [ "$RENDERS" = 1 ]; then
  IDS=$(python3 -c "import json;print(','.join(r['id'] for r in json.load(open('public/renders/renders.json'))['renders']))")
  node scripts/views.mjs "$IDS" --sufijo=dia --calidad=alta --espera=25000 --entre=14000 --limpio --forzar-ambiente \
    '--opciones={"plantaAlta":"caracol"}' '--visual={"lightIntensity":1.5,"lampDimmer":0}'
  python3 - <<'PY'
import json
from PIL import Image
for r in json.load(open('public/renders/renders.json'))['renders']:
    Image.open(f"screenshots/vistas/{r['id']}-dia.png").convert('RGB').save(f"anteproyecto/renders-dia/{r['id']}.jpg", quality=82)
PY
  # renders principales a doble resolución para las hojas A3
  node scripts/views.mjs "v01-exterior,v02b-fachada-a,v02-fachada-delantera,v06-desde-comedor,v04b-porche-estar,cr-01-comedor,cr-02-cocina,cr-03-caracol,v07-salon-ventanal,cr-05-suite" \
    --sufijo=a3 --escala=2 --calidad=alta --espera=30000 --entre=18000 --limpio --forzar-ambiente \
    '--opciones={"plantaAlta":"caracol"}' '--visual={"lightIntensity":1.5,"lampDimmer":0}'
  mkdir -p anteproyecto/renders-a3
  for f in screenshots/vistas/*-a3.png; do b=$(basename "$f" -a3.png); python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=85)" "$f" "anteproyecto/renders-a3/$b.jpg"; done
fi
npx vite-node "$DIR/datos.ts" "$OUT"
python3 "$DIR/planos.py" "$OUT" "$RAIZ/src/assets/logo-lo-moli.png" "$FECHA"
python3 "$DIR/axo.py" "$OUT"
node "$DIR/svg2png.cjs" "$OUT/axo-A.svg" "$OUT/axo-B.svg"
python3 "$DIR/doc.py" "$OUT" "$RAIZ" "$FECHA"
node "$DIR/pdf.cjs" "$OUT/anteproyecto.html" "$OUT/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf" "$FECHA"
node "$DIR/pdf.cjs" "$OUT/planos.html" "$OUT/Planos-y-renders-A3-Casa-Vinallop-Lo-Moli.pdf" "$FECHA" sin-pie
python3 -c "from pypdf import PdfReader;import os,sys;[print('PDF:',f,len(PdfReader(f).pages),'páginas',os.path.getsize(f)//1024,'KB') for f in sys.argv[1:]]" "$OUT/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf" "$OUT/Planos-y-renders-A3-Casa-Vinallop-Lo-Moli.pdf"
