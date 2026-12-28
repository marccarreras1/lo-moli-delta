#!/usr/bin/env bash
# Anteproyecto para el arquitecto: regenera el PDF con los datos actuales del modelo, la gestión,
# los pendientes, la memoria de calidades y las fotos de obra.
#   bash scripts/anteproyecto/generar.sh [--renders] [fecha dd/mm/aaaa]
#   --renders  vuelve a sacar los renders de día (≈8 min; hace falta `npx vite build` antes)
# Salida: anteproyecto/salida/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf (no se sube al repositorio).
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
fi
npx vite-node "$DIR/datos.ts" "$OUT"
python3 "$DIR/planos.py" "$OUT" "$RAIZ/src/assets/logo-lo-moli.png" "$FECHA"
python3 "$DIR/axo.py" "$OUT"
node "$DIR/svg2png.cjs" "$OUT/axo-A.svg" "$OUT/axo-B.svg"
python3 "$DIR/doc.py" "$OUT" "$RAIZ" "$FECHA"
node "$DIR/pdf.cjs" "$OUT/anteproyecto.html" "$OUT/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf" "$FECHA"
python3 -c "from pypdf import PdfReader;import os,sys;f=sys.argv[1];print('PDF:',f,len(PdfReader(f).pages),'páginas',os.path.getsize(f)//1024,'KB')" "$OUT/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf"
