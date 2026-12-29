# Casa Vinallop · Lo Molí · Delta

Estudio de la obra: aplicación React/three.js (gestión, bitácora, visor 3D, planos, memoria de calidades, pendientes y referencias). Todo en español.

## Anteproyecto para el arquitecto: mantenerlo siempre al día

La propiedad ha pedido (28/12/2026) que el anteproyecto **se actualice en todo momento**. Después de cada cambio en el proyecto (modelo, planos, desagües, estructura, medidas, pendientes, memoria de calidades, presupuestos, fotos de obra o renders):

1. Revisar los textos fijos de `scripts/anteproyecto/doc.py` que describan lo cambiado: estado actual de la obra, evolución por visitas (añadir la etapa nueva con sus fotos), programa, estructura, saneamiento, medidas en obra. Lo que sale de los datos (huecos, superficies, pendientes, partidas, memoria, planos) se actualiza solo.
2. Si cambian la estructura o los desagües, actualizar también `planos.py` (E-01, E-02, S-01, S-02) y `axo.py` (maquetas 3D).
3. Si cambian los renders: `npx vite build && bash scripts/anteproyecto/generar.sh --renders`. Si no, basta con `bash scripts/anteproyecto/generar.sh`.
4. Mirar las páginas cambiadas como imagen y enviar a la propiedad los dos PDF: `anteproyecto/salida/Anteproyecto-Casa-Vinallop-Lo-Moli.pdf` (documento completo) y `anteproyecto/salida/Planos-y-renders-A3-Casa-Vinallop-Lo-Moli.pdf` (12 planos y 10 renders en A3). Los PDF no se suben al repositorio; los renders de día (`anteproyecto/renders-dia/` y `anteproyecto/renders-a3/`, a doble resolución) sí.

Reglas del documento: no inventar precios, fechas ni medidas; no atribuir validaciones a un técnico (el predimensionado es orientativo); sin datos catastrales, IBAN ni NIF; el logo se usa tal cual.
