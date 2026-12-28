/**
 * CASA VINALLOP — definición del proyecto a partir de las fotografías de los bocetos
 * (planta baixa, frontal A, frontal B y altell) del 4 de octubre de 2026 y de las
 * respuestas de la propiedad.
 *
 * ORIENTACIÓN: la de los textos del boceto («PLANTA BAIXA» legible). X crece hacia
 * la derecha del papel (el dormitorio queda a la izquierda) e Y hacia abajo.
 * Y = 0 es la cara exterior del frontal A (lado superior); Y = 5,83 m, la del frontal B (antes 5,22 m).
 *
 * MEDIDAS: envolvente exterior de 16,33 × 5,22 m según el informe del arquitecto (cifras
 * transmitidas por la propiedad; el informe no se ha adjuntado). La cadena de cotas del boceto
 * (15,70 m) se interpreta como medida interior desde la cara interior del lateral izquierdo:
 * 15,70 + 2 × 0,30 = 16,30 m, a 3 cm del informe; esos 3 cm quedan en el extremo del estar.
 * El dormitorio, el baño y la escalera mantienen sus marcas de la cadena.
 *
 * ESTADOS: documentado = cota escrita o indicación de la propiedad · interpretado =
 * medido o deducido del dibujo (sin cota) · propuesto = decisión de diseño ·
 * pendiente = no se distingue o falta. Las medidas interpretadas se redondean a
 * 0,05 m y tienen una incertidumbre de unos ±0,2 m: el boceto está dibujado a mano.
 *
 * MÉTODO: en X, cada elemento se sitúa respecto a las marcas de la cadena de cotas más
 * próximas (0 · 3,50 · 6,00 · 9,50 · 10,70 · 15,70 m). En Y, las líneas largas del
 * boceto se toman como caras interiores de los muros (con ese criterio la encimera
 * sale de 0,60 m y el sofá de 0,85 m de fondo): Y = 0,30 + fracción × 4,10 m.
 */
import { FOTOS_PARCELA, PARCELA, SITUACION, VISTAS_DRON } from './parcela';
import { NORTE_CATASTRO } from './catastro';
import { CAMINO_FINCA, OLIVOS_FINCA } from './olivarFinca';
import type { CameraPreset, DataStatus, Site, LightPoint, LightingPlan, DesignReference, Furniture, MesaComedor, Opening, Outdoor, PendantGroup, ProjectData, Room, Trace, Vec2, Wall } from './types';

const r2 = (x: number) => Math.round(x * 100) / 100;
const rect = (x0: number, y0: number, x1: number, y1: number): Vec2[] => [[r2(x0), r2(y0)], [r2(x1), r2(y0)], [r2(x1), r2(y1)], [r2(x0), r2(y1)]];

// ---------- cotas principales ----------
/** Cadena de cotas del frontal B: 3,5 + 2,5 + 3,5 + 1,20 + 5 = 15,70 m (documentado, interpretada como interior). */
const CHAIN = [3.5, 2.5, 3.5, 1.2, 5];
/**
 * Largo exterior del informe del arquitecto: 16,33 m. Ancho: 5,43 m por dentro del bloque medidos en obra (propiedad,
 * 19/11/2026), con muros nuevos de bloque de 20 → 5,83 m por fuera; quitando ≈10 cm por muro de acabado interior quedan
 * ≈5,23 m libres (antes 5,22 m por fuera y 4,32 m libres).
 */
const L = 16.33;
const W = 5.83;
/** origen de la cadena: cara interior del lateral izquierdo */
const XI = 0.3;
/** el estar gana los 3 cm de diferencia entre la cadena y el informe */
const XR = r2(L - 0.3 - (XI + CHAIN.reduce((a, b) => a + b, 0)));
/**
 * Muros: bloque de 20 nuevo en toda la casa + ≈10 cm de acabado interior = 0,30 m (propiedad, 19/11/2026). El frontal B
 * ya no es el muro viejo de 0,60 m: se ha derribado y rehecho como el resto.
 */
const T = 0.3;
const TB = 0.3;
const TP = 0.1;
/** Altura total desde el terreno: 6,00 m (propiedad, 10/10/2026; los alzados del boceto marcaban 6,20 m). */
const H_TOTAL = 6.0;
/** El interior se eleva 0,36 m sobre el terreno (propiedad, 10/10/2026): suelo de planta baja a +0,36. */
const PB_EL = 0.36;
/** Altura libre mínima de 2,50 m por planta (propiedad): con el forjado de 0,30 m el suelo del altell sube a 2,80 m. */
const H_LIBRE = 2.5;
const ALTELL = r2(H_LIBRE + 0.3);
/** Canto del forjado del altell: 0,30 m (propiedad). */
const SLAB = r2(ALTELL - H_LIBRE);
const H_PB = r2(ALTELL - SLAB);

const h = T / 2;
const x0 = T, x1 = r2(L - T), y0 = T, y1 = r2(W - TB); // interior: 0,30–16,03 × 0,30–5,53
/** posición sobre la cadena de cotas (medida desde la cara interior del lateral izquierdo) */
const cx = (v: number) => r2(XI + v);
/** posición en el estar, referida al lateral derecho (gana los 3 cm del informe) */
const rx = (v: number) => r2(XI + v + XR);
/** Dormitorio de 3,50 m libres y baño de 2,00 m libres (propiedad, 10/10/2026); antes, ejes de la cadena 3,5 + 2,5. */
const DORM_LIBRE = 3.5;
const BANO_LIBRE = 2.0;
const X_DORM = r2(XI + DORM_LIBRE + TP / 2); // 3,85 tabique dormitorio / baño
const X_ESC = r2(X_DORM + TP + BANO_LIBRE); // 5,95 tabique baño / escalera
const X_PUERTA = cx(CHAIN[0] + CHAIN[1] + CHAIN[2]); // 9,80 puerta de entrada
const Y_PASILLO = 1.2; // línea del pasillo junto al frontal A (≈0,85 m libres, se conserva)
/** Puerta del baño: el arco dibujado en la línea del pasillo, junto a la escalera (propiedad). */
/** puerta exterior de la ducha (0,70 m) en el lado de la escalera de la zona húmeda */
const DUCHA_PUERTA_X0 = r2(X_ESC - TP / 2 - 0.05 - 0.7);
const BANO_PUERTA_X0 = r2(X_ESC - TP / 2 - 0.05 - 0.9); // puerta de 0,90 junto a la escalera
const ALT_X1 = r2(X_ESC + TP / 2); // 6,00 borde del altell
const ESC: [number, number, number, number] = [ALT_X1, r2(Y_PASILLO + TP / 2), r2(ALT_X1 + 1.2), y1];
/** cocina bajo la escalera: desde el 8.º peldaño la cara inferior queda por encima de la encimera (0,90 m) */
const ESC_HUECO = r2(ESC[1] + ((ESC[3] - ESC[1]) * 7) / 15);
/** con los sofás enfrentados, la mesa del rincón sale con cualquier mesa elegida (no con «sin mesa») */
const CON_MESA: MesaComedor[] = ['rectangular', 'redonda'];
/** mesa de comedor entre la isla y el salón */
const MESA_COM: Vec2 = [11.45, 1.7];
/** baño: zona húmeda de 1,20 m al fondo (contra el frontal B), con las dos duchas enfrentadas */
const B_X0 = r2(X_DORM + TP / 2); // 3,85 cara del tabique del dormitorio
const B_X1 = r2(X_ESC - TP / 2); // 6,25 cara del tabique de la escalera
const B_WET = r2(y1 - 1.2); // 3,42 límite de la zona húmeda

const S = {
  planta: 'boceto-planta-baixa',
  fa: 'boceto-frontal-a',
  fb: 'boceto-frontal-b',
  altell: 'boceto-altell',
  prop: 'indicacion-propiedad',
  informe: 'informe-arquitecto',
  presupuesto: 'presupuesto-pac26-0052',
  hip: 'hipotesis',
};

const ext = { levelId: 'pb', thickness: T, height: r2(H_TOTAL - PB_EL), kind: 'exterior' as const, status: 'documentado' as const, sourceId: S.prop };
const tab = { levelId: 'pb', thickness: TP, height: H_PB, kind: 'tabique' as const, status: 'interpretado' as const, sourceId: S.planta };

const walls: Wall[] = [
  { ...ext, id: 'muro-A', facade: 'A', a: [h, h], b: [L - h, h], ext: [h, h] },
  { ...ext, id: 'muro-derecho', facade: 'derecho', a: [L - h, h], b: [L - h, W - TB / 2], ext: [-h, -TB / 2] },
  { ...ext, id: 'muro-B', facade: 'B', thickness: TB, a: [h, W - TB / 2], b: [L - h, W - TB / 2], ext: [h, h] },
  { ...ext, id: 'muro-izquierdo', facade: 'izquierdo', a: [h, h], b: [h, W - TB / 2], ext: [-h, -TB / 2] },
  // tabique dormitorio / baño (cadena 3,50), desde la línea del pasillo hasta el frontal B
  { ...tab, id: 'tab-dormitorio', a: [X_DORM, Y_PASILLO - TP / 2], b: [X_DORM, y1] },
  // línea del pasillo: separa el pasillo (junto al frontal A) del baño
  { ...tab, id: 'tab-pasillo', a: [X_DORM + TP / 2, Y_PASILLO], b: [ALT_X1, Y_PASILLO] },
  // borde izquierdo de la escalera (cadena 6,00): cierra el baño
  { ...tab, id: 'tab-escalera', a: [X_ESC, Y_PASILLO + TP / 2], b: [X_ESC, y1] },
];

/** altura de la cristalera (ventanal del frontal A): 2,50 m (propiedad, 18/10/2026; antes ≈3,15 m medidos en el alzado A) */
const H_VENTANAL = 2.5;
const onAB = (x: number) => r2(x - h); // offset sobre el eje de los muros A y B (empieza en x = 0,15)
const openings: Opening[] = [
  {
    id: 'obertura-7m', label: 'Ventanal de 7 m', wallId: 'muro-A', kind: 'cristalera', offset: onAB(cx(7.4)), width: 7, sill: 0, height: H_VENTANAL,
    system: null, status: 'confirmado', sourceId: S.prop, variantKey: 'ventanal-7',
    note: 'La propiedad vuelve a los 7 m de los bocetos («OBERTURA 7 M»): menos pérdidas por el lado norte, menos coste y menos estructura que el de 9 m. En planta empieza junto a la escalera y en el alzado A termina a ≈1,4 m del extremo. Altura de 2,50 m (propiedad, 18/10/2026), como la puerta del dormitorio; antes se había tomado ≈3,15 m del alzado A. Carpintería no definida.',
  },
  {
    id: 'obertura-9m', label: 'Ventanal de 9 m (solicitado)', wallId: 'muro-A', kind: 'cristalera', offset: onAB(r2(ALT_X1 + 0.5)), width: 9, sill: 0, height: H_VENTANAL,
    system: null, status: 'propuesto', sourceId: S.prop, variantKey: 'ventanal-9',
    note: 'Solicitado por la propiedad y presupuestado (PAC26-0052: demolición para abertura de 9 m y zuncho de 9 m de 40 × 70 cm con triple armado, propuesta del constructor). Encaje en el modelo: de 6,85 a 15,85 m; deja un machón de 0,50 m junto al borde del altell y 0,48 m en la esquina (0,18 m de jamba interior más el lateral de 0,30 m). Apoyos, machones y zuncho pendientes de cálculo del arquitecto. La estufa queda delante del vidrio.',
  },
  {
    id: 'obertura-225-pb', label: 'Puerta exterior del dormitorio (1,50 m)', wallId: 'muro-A', kind: 'puerta', offset: onAB(r2(cx(1.4) + 2.25 / 2 - 0.75)), width: 1.5, sill: 0, height: 2.5, glazed: 'transparente',
    system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'confirmado', sourceId: S.prop,
    note: 'Puerta exterior del dormitorio de 1,50 m (propiedad, 10/10/2026), en el sitio de la obertura de 2,25 m del boceto y centrada en ella. Dos hojas de vidrio abatibles (propuesta). 1,50 × 2,50 m (propiedad, 10/10/2026): llega a la cara inferior del forjado del altell (2,50 m), así que no queda dintel de muro: el canto del forjado o un zuncho hace de dintel. A comprobar con el arquitecto.',
  },
  {
    id: 'obertura-225-altell', label: 'Obertura de 2,25 m (altell)', wallId: 'muro-A', kind: 'cristalera', offset: onAB(cx(1.4)), width: 2.25, sill: r2(ALTELL + 1.1), height: 1.3,
    system: null, status: 'interpretado', sourceId: S.fa,
    note: 'Anchura documentada (2,25 m), alineada con la de planta baja. Antepecho a 1,10 m sobre el suelo del altell. Con la casa a 6,00 m y el interior elevado 0,36 m solo quedan ≈2,49 m libres en el altell: el hueco baja a 1,30 m de alto (dintel 0,10 m bajo el forjado de cubierta). El alzado A lo dibujaba más alto. Los bordes en zigzag se ignoran (propiedad).',
  },
  {
    id: 'puerta-120', label: 'Puerta de entrada (1,20 × 2,10 m)', wallId: 'muro-B', kind: 'puerta', offset: onAB(X_PUERTA), width: 1.2, sill: 0, height: 2.1,
    system: { type: 'abatible', leaves: 1, status: 'interpretado' }, swing: { hinge: 'inicio', dir: -1 }, entrance: true, status: 'documentado', sourceId: S.planta,
    note: 'Anchura y posición documentadas (cadena de cotas y «120 cm» del frontal B). En el muro de 0,60 m. Una hoja con bisagra en el lado del 9,50, abre hacia dentro. 1,20 × 2,10 m (propiedad, 10/10/2026; antes 2,60 m de alto y el alzado B dibujaba ≈3,0 m).',
  },
  {
    id: 'puerta-terraza', label: 'Puerta del altell a la terraza (lateral izquierdo)', wallId: 'muro-izquierdo', kind: 'puerta', offset: 0.6, width: 0.9, sill: ALTELL, height: 2.1, glazed: 'transparente',
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, swing: { hinge: 'inicio', dir: -1 }, status: 'propuesto', sourceId: S.prop,
    note: 'Propuesta de la propiedad: terraza para el altell encima del cuarto técnico, con acceso desde el lateral. Puerta de vidrio de 0,90 m en el lateral izquierdo, en la parte del altell junto al frontal A (lejos de la cama). Abre hacia dentro. Con el cuarto técnico bajado a 2,75 m (propiedad), la terraza queda a +2,78, enrasada con el altell (+2,80) salvo el umbral: sin escalón interior. Pendiente: impermeabilización de la cubierta del cuarto, desagüe, carga de uso y cálculo del arquitecto.',
  },
  {
    id: 'puerta-70', label: 'Puerta de vidrio del baño (0,70 × 2,10 m, desde la ducha)', wallId: 'muro-B', kind: 'puerta', offset: onAB(DUCHA_PUERTA_X0), width: 0.7, sill: 0, height: 2.1, glazed: 'mate',
    system: { type: 'abatible', leaves: 1, status: 'documentado' }, swing: { hinge: 'fin', dir: 1 }, status: 'documentado', sourceId: S.prop,
    note: 'Puerta (propiedad) de 70 cm del frontal B, en la zona húmeda de las duchas. Indicación de la propiedad: «la puerta que hay debería ser de cristal y poder acceder desde la ducha». Hoja de vidrio en marco fino; vidrio mate propuesto por intimidad. Abre hacia fuera, con la bisagra en la jamba derecha en el plano. Se accede directamente desde la zona de duchas, sin celosía delante. 0,70 × 2,10 m (propiedad, 10/10/2026), en la zona húmeda del baño de 2,00 m, del lado de la escalera. Bajo el altell: altura 2,20 m (hipótesis). Umbral sin escalón, con un pequeño rebaje, y el sumidero lineal del plato justo delante de la puerta para que el agua no salga: solución aceptada por la propiedad; el detalle constructivo (rebaje, pendientes, impermeabilización) lo define el arquitecto.',
  },
  {
    id: 'puerta-bano', label: 'Puerta del baño', wallId: 'tab-pasillo', kind: 'puerta', offset: r2(BANO_PUERTA_X0 - (X_DORM + TP / 2)), width: 0.9, sill: 0, height: 2.1,
    system: { type: 'abatible', leaves: 1, status: 'interpretado' }, swing: { hinge: 'inicio', dir: 1 }, status: 'documentado', sourceId: S.prop,
    note: 'Entrada al baño desde el pasillo (propiedad). Bisagra y giro según el arco dibujado; altura estándar (hipótesis).',
  },
  // ---- aberturas adicionales: variantes para comparar (no confirmadas) ----
  {
    id: 'var-acceso-comedor', label: 'Puerta acristalada al comedor exterior (variante)', wallId: 'muro-derecho', kind: 'puerta', offset: 0.15, width: 0.9, sill: 0, height: 2.3,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, swing: { hinge: 'inicio', dir: -1 }, status: 'propuesto', sourceId: S.prop, variantKey: 'acceso-comedor',
    note: 'Acceso desde la zona de día al comedor del algarrobo por el lateral derecho (el ventanal está en el frontal A, no en ese lado). Entre la fachada A y el sofá; la estufa queda a ≈0,55 m: comprobar paso y distancias de seguridad. Lateral portante: hueco pendiente de cálculo.',
  },
  {
    id: 'var-ventana-comedor', label: 'Ventana del comedor · ventilación cruzada (variante)', wallId: 'muro-B', kind: 'ventana', offset: onAB(rx(13.0)), width: 1.2, sill: 1.1, height: 1.0,
    system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventilacion-cruzada', shutters: true,
    note: 'Ventana practicable en el frontal B, opuesta al ventanal, sobre el respaldo del sofá (antepecho 1,10 m). El presupuesto PAC26-0052 incluye «una ventana más en el comedor». Posición propuesta.',
  },
  {
    id: 'var-ventana-dormitorio', label: 'Ventana con contraventana en el dormitorio (variante)', wallId: 'muro-B', kind: 'ventana', offset: onAB(cx(2.75)), width: 0.6, sill: 0.9, height: 1.3,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventana-dormitorio', shutters: true,
    note: 'Ventana practicable con contraventana de madera junto a la cama, sobre la mesita. El presupuesto habla de dos ventanas en la habitación de abajo; la segunda no tiene sitio claro (armario empotrado en el lateral, cabecero en el frontal B): pendiente.',
  },
  {
    id: 'var-ventana-bano', label: 'Ventana alta del baño (variante)', wallId: 'muro-B', kind: 'ventana', offset: onAB(r2(X_DORM + 0.2)), width: 0.7, sill: 1.85, height: 0.5,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventana-bano',
    note: 'Ventana alta sobre la zona húmeda (presupuesto: «una ventana pequeña en el baño»), con extracción mecánica compatible con dos duchas (≈15 l/s, propuesta pendiente de proyecto de instalaciones).',
  },
  {
    id: 'var-ventana-altell-1', label: 'Ventana del altell 1 (variante)', wallId: 'muro-B', kind: 'ventana', offset: onAB(cx(0.6)), width: 0.6, sill: r2(ALTELL + 0.9), height: 1.2,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventanas-altell',
    note: 'El presupuesto incluye dos ventanas en la habitación de arriba. Propuesta: a ambos lados del cabecero, en el frontal B.',
  },
  {
    id: 'var-ventana-altell-2', label: 'Ventana del altell 2 (variante)', wallId: 'muro-B', kind: 'ventana', offset: onAB(r2(X_DORM + 0.1)), width: 0.6, sill: r2(ALTELL + 0.9), height: 1.2,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventanas-altell',
    note: 'Segunda ventana del altell (presupuesto). Posición propuesta.',
  },
  // ---- propuesta de ventanas al sur-suroeste (frontal B) y al algarrobo: la fachada soleada casi no tenía huecos ----
  {
    id: 'var-ventana-cocina', label: 'Ventana alta sobre la cocina (propuesta)', wallId: 'muro-B', kind: 'ventana', offset: onAB(8.1), width: 1.2, sill: 1.6, height: 0.9,
    system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventana-cocina',
    note: 'Propuesta: ventana apaisada justo encima de la balda de la cocina (antepecho 1,60 m), al sur-suroeste. Luz sobre la encimera y salida del aire caliente de la cocina. El muro de 0,60 m hace de parasol: en verano (sol a ≈75° al mediodía) el hueco queda a la sombra y en invierno (≈28°) entra el sol.',
  },
  {
    id: 'var-ventana-alta-1', label: 'Ventana alta en la doble altura 1 (propuesta)', wallId: 'muro-B', kind: 'ventana', offset: onAB(8.1), width: 1.2, sill: 4.2, height: 1.2,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventanas-altas',
    note: 'Propuesta: ventana alta en la doble altura (antepecho 4,20 m), alineada con la de la cocina. En invierno el sol bajo entra hasta el fondo del estar; con la cristalera del frontal A forma ventilación cruzada y por efecto chimenea saca el aire caliente en verano. Apertura motorizada o con varilla.',
  },
  {
    id: 'var-ventana-alta-2', label: 'Ventana alta en la doble altura 2 (propuesta)', wallId: 'muro-B', kind: 'ventana', offset: onAB(rx(12.4)), width: 1.2, sill: 4.2, height: 1.2,
    system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventanas-altas',
    note: 'Segunda ventana alta, sobre el sofá y alineada con la del comedor. Mismo criterio que la primera.',
  },
  {
    id: 'var-ventana-algarrobo', label: 'Ventana al algarrobo en el lateral derecho (propuesta)', wallId: 'muro-derecho', kind: 'ventana', offset: 2.35, width: 1.4, sill: 1.0, height: 1.2,
    system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop, variantKey: 'ventana-algarrobo', shutters: true,
    note: 'Propuesta: ventana sobre el respaldo del sofá lateral, mirando al tronco del algarrobo y al comedor exterior (este-sureste: sol de la mañana). Con contraventanas de madera. Lateral portante: hueco pendiente de cálculo.',
  },
];

const room = (id: string, levelId: string, name: string, poly: Vec2[], status: Room['status'], sourceId: string, note: string, extra: Partial<Room> = {}): Room => ({
  id, levelId, name, polygon: poly, status, sourceId, note, ...extra,
});
const rooms: Room[] = [
  room('dormitorio', 'pb', 'Dormitorio', rect(x0, y0, X_DORM - TP / 2, y1), 'interpretado', S.planta, 'Cama en el extremo izquierdo, cabecero contra el frontal B, y armario empotrado en el lateral.', { openTo: ['pasillo'] }),
  room('pasillo', 'pb', 'Pasillo', rect(X_DORM - TP / 2, y0, ALT_X1, Y_PASILLO - TP / 2), 'interpretado', S.planta, 'Franja de ≈0,85 m libres junto al frontal A: une la zona de día y el arranque de la escalera con el dormitorio.', { openTo: ['dormitorio', 'dia'] }),
  room('bano', 'pb', 'Baño', rect(X_DORM + TP / 2, Y_PASILLO + TP / 2, X_ESC - TP / 2, y1), 'documentado', S.prop, 'Entrada desde el pasillo, junto a la escalera (propiedad). Sin el armario del pasillo (eliminado por la propiedad), el baño ocupa todo el ancho entre el dormitorio y la escalera. Baño de 2,00 m libres (propiedad, 10/10/2026). Al fondo, zona húmeda común de 2,00 × 1,20 m con dos duchas enfrentadas (confirmado); lavabo a la izquierda e inodoro a la derecha según se entra (propuesta). Puerta exterior de vidrio de 0,70 × 2,10 m en la zona húmeda.'),
  room('dia', 'pb', 'Cocina y estar', rect(ALT_X1, y0, x1, y1), 'documentado', S.prop, 'Doble altura (propiedad). Entrada al baño por el pasillo. Escalera en L, cocina junto a la escalera con isla central, sofá en L y estufa.', { openTo: ['pasillo'] }),
  room('altell', 'altell', 'Altell', rect(x0, y0, ALT_X1, y1), 'documentado', S.prop, 'Zona diáfana a 2,80 m con cama de matrimonio (propiedad), sobre el dormitorio, el pasillo y el baño. La zona de día es de doble altura. Borde hacia la doble altura a 5,70 m del lateral izquierdo, con barandilla.'),
];

// opción de hueco y pasarela (ver PLANTA_PASARELA)
const X_HUECO_0 = ALT_X1; // 6,00 borde de la suite
const X_HUECO_1 = r2(ALT_X1 + 2.0); // 8,00 borde de la parte de los dormitorios
const Y_PASARELA = 4.4; // la escalera desembarca en la pasarela (de 4,40 al frontal B)
const ESC_PS: [number, number, number, number] = [ALT_X1, 0.6, ESC[2], Y_PASARELA];
const X_BANO_PB = 2.8; // tabique baño / cocina en planta baja
const X_PS_BANO = r2(X_HUECO_1 + TP / 2); // 8,05 tabique del baño alto hacia el hueco
const X_PS_DORM2 = 10.1;
const X_PS_DORM3 = 13.1;
const Y_PS_PASILLO = r2(Y_PASARELA + TP / 2); // 4,45 tabique de los dormitorios hacia el pasillo
const PS_TAB_PB = { ...tab, status: 'propuesto' as const, sourceId: S.prop };
const ps = (x: Partial<Furniture> & Pick<Furniture, 'id' | 'type' | 'label' | 'roomId' | 'x' | 'y' | 'w' | 'd' | 'h' | 'rot'>): Furniture => ({ status: 'propuesto', onlyIf: { plantaAlta: 'pasarela' }, ...x } as Furniture);
// opción de escalera central (ver PLANTA_CENTRAL)
const EC_X0 = r2((x0 + x1) / 2 - 0.6); // 7,57 la escalera, centrada en la casa
const EC_X1 = r2(EC_X0 + 1.2); // 8,77
const EC_Y_LLEGADA = 1.5; // la escalera sube hacia el frontal A y desembarca en el pasillo alto
const ESC_EC: [number, number, number, number] = [EC_X0, EC_Y_LLEGADA, EC_X1, 5.4];
const EC_X_SUITE = 5.0;
const EC_X_DORM3 = 12.5;
const ec = (x: Partial<Furniture> & Pick<Furniture, 'id' | 'type' | 'label' | 'roomId' | 'x' | 'y' | 'w' | 'd' | 'h' | 'rot'>): Furniture => ({ status: 'propuesto', onlyIf: { plantaAlta: 'central' }, ...x } as Furniture);
// opción «Vinoteca y escalera de caracol» (plano R11 de la propiedad, ver PLANTA_CARACOL). Las cotas del plano se toman
// desde la cara interior del lateral izquierdo (x = 0,30): baño 2,00 · cocina 3,30 · 0,10 · caracol Ø 2,00 · 0,60 · acceso 1,25
const CR_X_BANO = 2.35; // tabique baño / cocina (baño de 2,00 m libres)
// 2,24 tabique vinoteca / baño: la propiedad alarga el lateral de la cocina hasta alinearlo con la isla (cara a y 2,29),
// el baño crece con él (2,00 × 3,24 m) y la vinoteca se acorta a 1,80 m
const CR_Y_BANO = 2.24;
const CR_COC_X0 = r2(CR_X_BANO + TP / 2); // 2,40 cara del tabique del baño
const CR_COC_X1 = 5.6; // fin del frente de cocina (3,30 m con el tabique)
const CR_ESC: [number, number, number, number] = [5.7, r2(y1 - 2.0), 7.7, y1]; // caracol de Ø 2,00 contra el frontal B
const CR_EJE: Vec2 = [r2((CR_ESC[0] + CR_ESC[2]) / 2), r2((CR_ESC[1] + CR_ESC[3]) / 2)];
const CR_PUERTA_X = 8.2; // acceso: 8,00 m desde el bloque del lateral izquierdo (cara del bloque en x = 0,20), medido en obra (propiedad, 21/12)
const CR_PUERTA_ANCHO = 0.9; // hueco de 0,90 m medido en obra (propiedad, 21/12; el R11 dibujaba 1,25 m)
const CR_HUECO_0 = CR_ESC[0]; // 5,70 borde de la suite
const CR_HUECO_1 = CR_ESC[2]; // 7,70 borde de los dormitorios (2,00 m entre bordes)
const CR_Y_PASARELA = CR_EJE[1]; // 4,53 pasarela de 1,00 m junto al frontal B
const CR_Y_PASILLO = r2(CR_Y_PASARELA - TP / 2); // 4,48 tabique de los dormitorios hacia el pasillo alto
const CR_X_DORM2 = 10.75; // tabique dormitorio 2 / dormitorio 3 (planta alta)
const CR_X_BANO_ALTO = 13.75; // tabique dormitorio 3 / baño: el baño va a la esquina derecha (propiedad, 17/12/2026)
const CR_ISLA: Vec2 = [4.9, 2.74]; // isla de 1,80: 1,00 m libre hasta el lateral de la cocina
const CR_MESA: Vec2 = [10.55, 2.2];
const cr = (x: Partial<Furniture> & Pick<Furniture, 'id' | 'type' | 'label' | 'roomId' | 'x' | 'y' | 'w' | 'd' | 'h' | 'rot'>): Furniture => ({ status: 'propuesto', onlyIf: { plantaAlta: 'caracol' }, ...x } as Furniture);
const f = (x: Furniture) => x;
/** cara interior del frontal B y del frontal A */
const YB = y1;
const furniture: Furniture[] = [
  // dormitorio (posición de los bocetos, sin cambios respecto a la cadena de cotas)
  // armario empotrado (propiedad: «mueve el armario y pon un pequeño armario en el lado del cristal»): se acorta y se lleva
  // hacia el frontal A, lejos de la cama, y se añade uno pequeño junto a la cristalera del dormitorio
  f({ id: 'armario', type: 'armario', label: 'Armario empotrado', roomId: 'dormitorio', x: r2(x0 + 0.25), y: r2(y0 + 1.1), w: 2.2, d: 0.5, h: 2.4, rot: 270, status: 'propuesto', note: 'Armario de 2,20 m en el lateral izquierdo, desplazado hacia el frontal A (indicación de la propiedad): ya no queda al lado de la cama y el paso junto a ella pasa de 0,68 m a ≈1,2 m.' }),
  f({ id: 'armario-cristal', type: 'armario', label: 'Armario pequeño (lado de la cristalera)', roomId: 'dormitorio', x: r2(x0 + 0.5 + 0.06 + 0.4), y: r2(y0 + 0.25), w: 0.8, d: 0.5, h: 2.1, rot: 0, status: 'propuesto', note: 'Armario pequeño de 0,80 m en el frontal A, entre el armario empotrado y la cristalera del dormitorio (indicación de la propiedad).' }),
  f({ id: 'cama', type: 'cama', label: 'Cama 160 × 200', roomId: 'dormitorio', x: cx(1.98), y: r2(YB - 1.0), w: 1.6, d: 2.0, h: 0.55, rot: 180, status: 'interpretado', note: 'Dibujada de ≈1,65 × 2,05 m con dos almohadas y el embozo; cabecero contra el frontal B.' }),
  f({ id: 'mesita-dorm', type: 'mesita', label: 'Mesita', roomId: 'dormitorio', x: cx(3.05), y: r2(YB - 0.22), w: 0.4, d: 0.36, h: 0.5, rot: 180, status: 'propuesto', note: 'Al lado libre de la cama (el otro lado queda junto al armario empotrado).' }),
  f({ id: 'balda-dorm', type: 'balda', label: 'Balda de apoyo', roomId: 'dormitorio', x: cx(1.0), y: r2(YB - 0.15), w: 0.3, d: 0.25, h: 0.55, rot: 180, status: 'propuesto', note: 'Balda volada de madera entre el armario y la cama: deja libre el suelo y el paso al armario.' }),
  f({ id: 'aplique-dorm-1', type: 'aplique', label: 'Aplique de pared', roomId: 'dormitorio', x: cx(0.98), y: r2(YB - 0.04), w: 0.16, d: 0.08, h: 1.3, rot: 180, status: 'propuesto' }),
  f({ id: 'aplique-dorm-2', type: 'aplique', label: 'Aplique de pared', roomId: 'dormitorio', x: cx(2.98), y: r2(YB - 0.04), w: 0.16, d: 0.08, h: 1.3, rot: 180, status: 'propuesto' }),
  // altell (zona diáfana)
  f({ id: 'cama-altell', type: 'cama', label: 'Cama de matrimonio 160 × 200', roomId: 'altell', x: cx(2.5), y: r2(YB - 1.0), w: 1.6, d: 2.0, h: 0.55, rot: 180, status: 'propuesto', note: 'Cama de matrimonio en el altell (propiedad). Posición propuesta: cabecero contra el frontal B, mirando a la obertura de 2,25 m.' }),
  f({ id: 'mesita-altell-1', type: 'mesita', label: 'Mesita', roomId: 'altell', x: cx(1.45), y: r2(YB - 0.23), w: 0.45, d: 0.45, h: 0.5, rot: 180, status: 'propuesto' }),
  f({ id: 'mesita-altell-2', type: 'mesita', label: 'Mesita', roomId: 'altell', x: cx(3.55), y: r2(YB - 0.23), w: 0.45, d: 0.45, h: 0.5, rot: 180, status: 'propuesto' }),
  // baño: dos duchas enfrentadas al fondo (propiedad), lavabo de obra a la izquierda y inodoro a la derecha
  // (izquierda y derecha según se entra desde el pasillo, mirando hacia el frontal B)
  f({ id: 'ducha', type: 'ducha', label: 'Zona húmeda · dos duchas enfrentadas', roomId: 'bano', x: r2((B_X0 + B_X1) / 2), y: r2((B_WET + YB) / 2), w: r2(B_X1 - B_X0), d: r2(YB - B_WET), h: 2.0, rot: 0, status: 'confirmado',
    note: 'Dos duchas una frente a la otra (propiedad): rociadores en los tabiques opuestos (dormitorio y escalera), orientados hacia la zona húmeda común de 2,00 × 1,20 m (baño de 2,00 m), con mandos independientes. Separación con celosía cerámica (A o B), vidrio fijo por la cara húmeda y cortina en el acceso con carril propio (propuesta). Desde la zona húmeda se sale al exterior por la puerta de vidrio de 70 cm del frontal B (propiedad).' }),
  f({ id: 'lavabo', type: 'lavabo', label: 'Lavabo de obra', roomId: 'bano', x: r2(B_X1 - 0.28), y: 2.68, w: 1.05, d: 0.55, h: 0.85, rot: 90, status: 'propuesto', note: 'Lavabo de obra con un seno, dos cajones de madera, hueco inferior y espejo grande (referencia del baño). En el lateral izquierdo según se entra, contra el tabique de la escalera.' }),
  f({ id: 'inodoro', type: 'inodoro', label: 'Inodoro', roomId: 'bano', x: r2(B_X0 + 0.33), y: 2.42, w: 0.38, d: 0.65, h: 0.42, rot: 270, status: 'propuesto', note: 'En el lateral derecho según se entra, fuera del eje de la puerta para dar privacidad. Saneamiento a comprobar (el boceto marcaba «×» de agua en este tabique).' }),
  // cocina lineal contra el frontal B (propiedad), entre la escalera y la puerta de entrada.
  // Con rot 180 el eje local va de la puerta hacia la escalera: frigorífico, placa y horno, lavavajillas, fregadero.
  f({ id: 'encimera', type: 'encimera', label: 'Cocina', roomId: 'dia', x: r2((ESC[2] + 9.75) / 2), y: r2(YB - 0.3), w: r2(9.75 - ESC[2]), d: 0.6, h: 0.9, rot: 180, status: 'confirmado',
    modules: [{ kind: 'frigorifico', w: 0.55 }, { kind: 'placa-horno', w: 0.6 }, { kind: 'lavavajillas', w: 0.45 }, { kind: 'fregadero', w: 0.6 }, { kind: 'cajones', w: r2(9.75 - ESC[2] - 2.2) }],
    note: 'Cocina junto a la escalera (propiedad), contra el frontal B. Módulos propuestos sobre los dos puntos de agua del boceto: fregadero y lavavajillas; placa con horno debajo y frigorífico integrado bajo encimera (no cabe una columna: al lado está la puerta de entrada). Frentes de roble con nudos dentro de una envolvente mineral clara, encimera y salpicadero coordinados, balda corrida gruesa y grifo extraíble negro mate (referencia 01).' }),
  // isla de obra: estructura de la referencia 05 y acabado de la 06; deja 1,00 m de paso hasta la cocina
  f({ id: 'isla', type: 'isla', label: 'Isla de obra', roomId: 'dia', x: cx(9.05), y: r2(YB - 0.6 - 1.0 - 0.475), w: 1.6, d: 0.95, h: 0.9, rot: 0, status: 'propuesto',
    note: 'Isla central (propiedad). Estructura de la referencia 05: hueco de 1,00 m para tres taburetes y dos estantes abiertos de 0,30 m en el mismo frente (hacia el frontal A), apoyos macizos. Acabado de la referencia 06: piezas verticales de terracota a junta corrida con juntas claras y encimera clara de esquinas suavizadas. 1,60 × 0,95 m, altura 0,90 m: deja 1,00 m de paso hasta la cocina (también hasta el tramo bajo la escalera) y ≈1,3 m detrás de los taburetes. El boceto dibuja ≈1,55 × 1,65 m (se conserva como trazo).' }),
  ...[8.4, 8.8, 9.2].map((x, i) => f({ id: `taburete-${i + 1}`, type: 'taburete', label: 'Taburete', roomId: 'dia', x: cx(x), y: r2(YB - 0.6 - 1.0 - 0.95 - 0.2), w: 0.38, d: 0.38, h: 0.65, rot: 0, status: 'propuesto' })),
  // cocina también bajo la escalera (propiedad): tramo de encimera en el lado abierto de la escalera, donde los peldaños
  // ya vuelan por encima de la encimera; forma una L con la cocina del frontal B
  f({ id: 'encimera-escalera', type: 'encimera', label: 'Cocina bajo la escalera', roomId: 'dia', x: r2(ESC[2] - 0.3), y: r2((ESC_HUECO + y1) / 2), w: r2(y1 - ESC_HUECO), d: 0.6, h: 0.9, rot: 270, underStair: true, status: 'propuesto',
    modules: [{ kind: 'cajones', w: 0.6 }, { kind: 'puertas', w: r2(y1 - ESC_HUECO - 1.2) }, { kind: 'cajones', w: 0.6 }],
    note: 'Indicación de la propiedad: «debajo la escalera pon cocina también». Encimera de 0,60 m en el lado abierto de la escalera, desde donde los peldaños quedan por encima de 0,90 m hasta el frontal B, unida en L con la cocina existente. Bajo la escalera, la escalera pasa a ser una losa escalonada. Cajones y puertas propuestos (mismos frentes de roble y encimera); detrás queda un hueco de ≈0,60 m bajo los peldaños para almacenaje. Sin salpicadero ni baldas altas: encima vuelan los peldaños. La altura libre sobre la encimera va de ≈0,20 m en el arranque a más de 1 m junto al frontal B.' }),
  // mesa de comedor para 4 (propiedad) entre la isla y el salón, junto al ventanal
  f({ id: 'mesa-comedor', type: 'mesa', onlyIf: { salon: 'sofa-l', mesaComedor: 'rectangular' }, label: 'Mesa de comedor (4 plazas)', roomId: 'dia', x: MESA_COM[0], y: MESA_COM[1], w: 1.2, d: 0.8, h: 0.75, rot: 0, status: 'propuesto', color: '#8d5c3c',
    note: 'Mesa de comedor para cuatro (indicación de la propiedad): madera maciza de 120 × 80 cm, como la mesa del salón, con dos sillas a cada lado. Entre la isla y el sofá, cerca del ventanal; medidas y modelo propuestos.' }),
  ...[[-0.3, -1], [0.3, -1], [-0.3, 1], [0.3, 1]].map(([dx, side], i) => f({ id: `silla-comedor-${i + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x: r2(MESA_COM[0] + dx), y: r2(MESA_COM[1] + side * 0.6), w: 0.44, d: 0.44, h: 0.82, rot: side < 0 ? 0 : 180, status: 'propuesto', onlyIf: { salon: 'sofa-l', mesaComedor: 'rectangular' } })),
  // variante: mesa redonda de Ø 0,90 con cuatro sillas en diagonal (gana paso hacia el ventanal)
  f({ id: 'mesa-comedor-redonda', type: 'mesa-redonda', label: 'Mesa de comedor redonda Ø 0,90 (4 plazas)', roomId: 'dia', x: MESA_COM[0], y: r2(MESA_COM[1] + 0.1), w: 0.9, d: 0.9, h: 0.75, rot: 0, status: 'propuesto', color: '#8d5c3c', onlyIf: { salon: 'sofa-l', mesaComedor: 'redonda' },
    note: 'Variante de la mesa de comedor: redonda de madera maciza, Ø 0,90 m, pie central, para cuatro. Con las sillas en diagonal deja ≈0,70 m hasta el ventanal (la rectangular deja ≈0,58 m) y la circulación alrededor es más fluida. Medidas y modelo propuestos.' }),
  ...[0, 1, 2, 3].map((k) => {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    return f({ id: `silla-redonda-${k + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x: r2(MESA_COM[0] + Math.cos(a) * 0.7), y: r2(MESA_COM[1] + 0.1 + Math.sin(a) * 0.7), w: 0.44, d: 0.44, h: 0.82, rot: r2((Math.atan2(Math.cos(a), Math.sin(a)) * 180) / Math.PI + 180), status: 'propuesto', onlyIf: { salon: 'sofa-l', mesaComedor: 'redonda' } });
  }),
  f({ id: 'sofa-b', onlyIf: { salon: 'sofa-l' }, type: 'sofa-l', label: 'Sofá en L (frontal B)', roomId: 'dia', x: r2(rx(12.75) + 0.25), y: r2(YB - 0.43), w: 3.5, d: 0.85, h: 0.8, rot: 180, status: 'documentado', note: 'Sofá (propiedad): tramo desde la jamba de la puerta, fondo ≈0,85 m. Colchonetas gruesas y cojines blancos y crudos (referencia 03).' }),
  // recibidor (propiedad): el sofá empieza 50 cm más lejos de la puerta y, junto a la jamba, banco de obra con colgadores
  f({ id: 'banco-recibidor', type: 'banco', label: 'Banco de obra del recibidor', roomId: 'dia', x: r2(X_PUERTA + 1.2 + 0.29), y: r2(YB - 0.2), w: 0.5, d: 0.4, h: 0.8, rot: 180, status: 'propuesto', note: 'Banco de obra de 0,50 m junto a la puerta de entrada para sentarse y dejar cosas, con colgadores encima (indicación de la propiedad).' }),
  f({ id: 'colgadores-recibidor', type: 'balda', label: 'Colgadores', roomId: 'dia', x: r2(X_PUERTA + 1.2 + 0.29), y: r2(YB - 0.1), w: 0.5, d: 0.2, h: 1.75, rot: 180, status: 'propuesto' }),
  f({ id: 'sofa-lateral', onlyIf: { salon: 'sofa-l' }, type: 'sofa-l', label: 'Sofá en L (lateral derecho)', roomId: 'dia', x: r2(x1 - 0.33), y: r2(YB - 1.4), w: 2.8, d: 0.65, h: 0.8, rot: 90, status: 'documentado', note: 'Segundo tramo del sofá contra el lateral derecho; fondo dibujado ≈0,65 m.' }),
  f({ id: 'estufa', type: 'estufa', label: 'Estufa', roomId: 'dia', x: rx(14.43), y: 0.9, w: 0.8, d: 0.8, h: 1.0, rot: 0, onlyIf: { salon: 'sofa-l', chimenea: 'estufa' }, status: 'documentado', note: 'El círculo del boceto (propiedad), junto al frontal A al final de la obertura. Dibujado de ≈1 m de diámetro; salida de humos supuesta. Con el ventanal de 9 m queda delante del vidrio.' }),
  // variante: chimenea de obra contra el lateral derecho, a continuación del sofá de obra (referencia de la propiedad)
  f({ id: 'chimenea-obra', type: 'chimenea-obra', label: 'Chimenea de obra (variante)', roomId: 'dia', x: r2(x1 - 0.33), y: r2(y0 + 0.75), w: 1.5, d: 0.65, h: r2(H_TOTAL - PB_EL), rot: 90, status: 'propuesto', onlyIf: { salon: 'sofa-l', chimenea: 'obra' },
    note: 'Variante (imagen de referencia de la propiedad): volumen de obra encalado de 1,50 m pegado al lateral derecho y hasta la cubierta, con hogar cerrado acristalado de ≈75 × 65 cm, leñero vertical empotrado y banco de obra de 0,42 m con remate oscuro delante del fuego, que continúa en el sofá de obra del lateral. Sustituye a la estufa redonda. Salida de humos por dentro del volumen hasta la cubierta. Pendiente: modelo de hogar, salida de humos, distancias a materiales combustibles y aire de combustión. Incompatible con la variante de puerta al comedor exterior en este mismo lateral.' }),
  // variante de salón (propiedad): dos sofás enfrentados en el centro, perpendiculares a los frontales A y B, y la mesa
  // de comedor rectangular en el rincón de la cristalera (donde va la variante de chimenea), con banco de obra
  f({ id: 'sofa-enfrentado-1', type: 'sofa', label: 'Sofá enfrentado 1 (variante)', roomId: 'dia', x: 11.5, y: 2.9, w: 2.0, d: 0.9, h: 0.8, rot: 270, status: 'propuesto', onlyIf: { salon: 'enfrentados' },
    note: 'Variante: dos sofás de 2,00 × 0,90 m en el centro del estar, perpendiculares a los frontales A y B y mirándose, con la mesa baja entre ellos. Deja ≈0,90 m hasta la isla, ≈0,70 m hasta el frontal B, libre el barrido de la puerta de entrada y ≈1,4 m de paso junto al ventanal.' }),
  f({ id: 'sofa-enfrentado-2', type: 'sofa', label: 'Sofá enfrentado 2 (variante)', roomId: 'dia', x: 14.0, y: 2.9, w: 2.0, d: 0.9, h: 0.8, rot: 90, status: 'propuesto', onlyIf: { salon: 'enfrentados' } }),
  f({ id: 'alfombra-enfrentados', type: 'alfombra', label: 'Alfombra de yute', roomId: 'dia', x: 12.75, y: 2.9, w: 2.4, d: 1.7, h: 0.012, rot: 90, status: 'propuesto', onlyIf: { salon: 'enfrentados' } }),
  f({ id: 'mesa-baja-enfrentados', type: 'mesa-centro', label: 'Mesa baja de madera 110 × 80', roomId: 'dia', x: 12.75, y: 2.9, w: 1.1, d: 0.6, h: 0.42, rot: 90, status: 'propuesto', color: '#8d5c3c', onlyIf: { salon: 'enfrentados' } }),
  f({ id: 'mesa-comedor-rincon', type: 'mesa', label: 'Mesa de comedor rectangular (rincón de la cristalera)', roomId: 'dia', x: 15.15, y: 1.2, w: 1.2, d: 0.8, h: 0.75, rot: 90, status: 'propuesto', color: '#8d5c3c', onlyIf: { salon: 'enfrentados', mesaComedor: CON_MESA },
    note: 'Variante: mesa de comedor de 120 × 80 cm en el rincón del lateral derecho junto a la cristalera (sitio de la variante de chimenea), con banco de obra contra el lateral y dos sillas. En esta variante no hay estufa: el fuego tendría que ir a otro sitio (p. ej. al fondo, contra el frontal B entre los sofás).' }),
  f({ id: 'banco-comedor-rincon', type: 'banco', label: 'Banco de obra del comedor', roomId: 'dia', x: r2(x1 - 0.23), y: 1.2, w: 1.5, d: 0.45, h: 0.8, rot: 90, status: 'propuesto', onlyIf: { salon: 'enfrentados' } }),
  ...[0.9, 1.5].map((y, i) => f({ id: `silla-rincon-${i + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x: 14.5, y, w: 0.44, d: 0.44, h: 0.82, rot: 270, status: 'propuesto', onlyIf: { salon: 'enfrentados', mesaComedor: CON_MESA } })),
  f({ id: 'alfombra-salon', onlyIf: { salon: 'sofa-l' }, type: 'alfombra', label: 'Alfombra de yute', roomId: 'dia', x: rx(12.85), y: r2(YB - 0.85 - 0.8), w: 2.4, d: 1.7, h: 0.012, rot: 0, status: 'propuesto', note: 'Alfombra de fibra natural con dibujo (referencia 03).' }),
  f({ id: 'mesa-salon', onlyIf: { salon: 'sofa-l' }, type: 'mesa-centro', label: 'Mesa de madera 110 × 80', roomId: 'dia', x: rx(12.85), y: r2(YB - 0.85 - 0.8), w: 1.1, d: 0.8, h: 0.42, rot: 0, status: 'propuesto', color: '#8d5c3c', note: 'Mesa de madera maciza de ≈110 × 80 cm (indicación de la propiedad), baja como en la referencia 03, a 0,40 m del sofá.' }),
  f({ id: 'jarron-salon', onlyIf: { salon: 'sofa-l' }, type: 'jarron', label: 'Cuenco de barro', roomId: 'dia', x: rx(13.15), y: r2(YB - 0.85 - 0.85), w: 0.22, d: 0.22, h: 0.42, rot: 0, status: 'propuesto' }),
  // propuesta de mobiliario (02/11/2026): piezas que faltaban, orientativas
  f({ id: 'butaca-salon', onlyIf: { salon: 'sofa-l' }, type: 'butaca', label: 'Butaca de ratán (propuesta)', roomId: 'dia', x: 14.2, y: 2.15, w: 0.72, d: 0.72, h: 0.75, rot: 90, status: 'propuesto', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover. Cierra el estar entre la mesa baja y la estufa, de cara al sofá, sin tapar la cristalera ni el paso al comedor.' }),
  f({ id: 'escritorio-altell', type: 'mesa', label: 'Escritorio de madera 120 × 60 (propuesta)', roomId: 'altell', x: 2.83, y: 0.62, w: 1.2, d: 0.6, h: 0.75, rot: 0, status: 'propuesto', color: '#8d5c3c', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover. Bajo la ventana del altell, con luz natural de frente.' }),
  f({ id: 'silla-escritorio-altell', type: 'silla', label: 'Silla de escritorio (propuesta)', roomId: 'altell', x: 2.83, y: 1.15, w: 0.44, d: 0.44, h: 0.82, rot: 180, status: 'propuesto', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover.' }),
  // planta alta completa (propuesta, 08/12/2026): baño compartido y dos dormitorios sobre la zona de día
  f({ id: 'banera-alta', onlyIf: { plantaAlta: 'completa' }, type: 'banera', label: 'Bañera exenta 170 × 75 (planta alta)', roomId: 'bano-alto', x: 8.42, y: r2(YB - 0.45), w: 1.7, d: 0.75, h: 0.6, rot: 0, status: 'propuesto', note: 'Con la planta completa, la bañera pasa al baño de la planta alta.' }),
  f({ id: 'lavabo-alto', onlyIf: { plantaAlta: 'completa' }, type: 'lavabo', label: 'Lavabo de obra (planta alta)', roomId: 'bano-alto', x: 9.27, y: 2.55, w: 1.05, d: 0.55, h: 0.85, rot: 90, status: 'propuesto' }),
  f({ id: 'inodoro-alto', onlyIf: { plantaAlta: 'completa' }, type: 'inodoro', label: 'Inodoro (planta alta)', roomId: 'bano-alto', x: 7.63, y: 2.9, w: 0.38, d: 0.65, h: 0.42, rot: 270, status: 'propuesto' }),
  f({ id: 'cama-dorm-2', onlyIf: { plantaAlta: 'completa' }, type: 'cama', label: 'Cama 150 × 200 (dormitorio 2)', roomId: 'dorm-2', x: 11.2, y: r2(YB - 1.0), w: 1.5, d: 2.0, h: 0.55, rot: 180, status: 'propuesto' }),
  f({ id: 'armario-dorm-2', onlyIf: { plantaAlta: 'completa' }, type: 'armario', label: 'Armario (dormitorio 2)', roomId: 'dorm-2', x: 12.52, y: 2.55, w: 1.6, d: 0.5, h: 2.1, rot: 90, status: 'propuesto' }),
  f({ id: 'cama-dorm-3', onlyIf: { plantaAlta: 'completa' }, type: 'cama', label: 'Cama 150 × 200 (dormitorio 3)', roomId: 'dorm-3', x: 14.6, y: r2(YB - 1.0), w: 1.5, d: 2.0, h: 0.55, rot: 180, status: 'propuesto' }),
  f({ id: 'armario-dorm-3', onlyIf: { plantaAlta: 'completa' }, type: 'armario', label: 'Armario (dormitorio 3)', roomId: 'dorm-3', x: 13.18, y: 2.55, w: 1.6, d: 0.5, h: 2.1, rot: 270, status: 'propuesto' }),
  f({ id: 'mesa-dorm-3', onlyIf: { plantaAlta: 'completa' }, type: 'mesa', label: 'Escritorio (dormitorio 3)', roomId: 'dorm-3', x: 15.6, y: 2.2, w: 1.2, d: 0.6, h: 0.75, rot: 90, status: 'propuesto' }),
  f({ id: 'banera-altell', onlyIf: { plantaAlta: ['altell', 'pasarela'] }, type: 'banera', label: 'Bañera exenta 170 × 75 (propuesta)', roomId: 'altell', x: 4.95, y: 0.72, w: 1.7, d: 0.75, h: 0.6, rot: 0, status: 'propuesto', note: 'Indicación de la propiedad (02/11/2026): bañera en la habitación del altell. Exenta, contra el frontal A junto a la ventana, encima del pasillo y del baño de abajo: el desagüe baja al baño en menos de 1 m y el agua sube del baño. Pendiente: refuerzo del forjado de madera del altell bajo la bañera (llena pesa ≈300–400 kg), impermeabilización del suelo alrededor, pendiente del desagüe y cómo se separa del vacío de la doble altura (humedad y vistas desde el salón). No está en el presupuesto PEB26-0005.' }),
  // hueco y pasarela (propuesta, 08/12/2026): planta baja sin dormitorio y baño, dos dormitorios arriba
  ps({ id: 'ps-ducha', onlyIf: { plantaAlta: ['pasarela', 'central'] }, type: 'ducha', label: 'Ducha de obra', roomId: 'bano', x: r2((x0 + X_BANO_PB - TP / 2) / 2), y: r2(YB - 0.65), w: r2(X_BANO_PB - TP / 2 - x0 - 0.02), d: 1.3, h: 2.0, rot: 0 }),
  ps({ id: 'ps-lavabo', onlyIf: { plantaAlta: ['pasarela', 'central'] }, type: 'lavabo', label: 'Lavabo de obra', roomId: 'bano', x: r2(x0 + 0.28), y: 2.9, w: 1.2, d: 0.55, h: 0.85, rot: 270 }),
  ps({ id: 'ps-inodoro', onlyIf: { plantaAlta: ['pasarela', 'central'] }, type: 'inodoro', label: 'Inodoro', roomId: 'bano', x: r2(x0 + 0.33), y: 1.7, w: 0.38, d: 0.65, h: 0.42, rot: 270 }),
  ps({ id: 'ps-armario-bano', onlyIf: { plantaAlta: ['pasarela', 'central'] }, type: 'armario', label: 'Armario de toallas', roomId: 'bano', x: r2(X_BANO_PB - TP / 2 - 0.25), y: 3.0, w: 1.2, d: 0.5, h: 2.1, rot: 90 }),
  ps({ id: 'ps-encimera', type: 'encimera', label: 'Cocina', roomId: 'dia', x: r2((X_BANO_PB + TP / 2 + ALT_X1) / 2), y: r2(YB - 0.3), w: r2(ALT_X1 - X_BANO_PB - TP / 2), d: 0.6, h: 0.9, rot: 180,
    modules: [{ kind: 'frigorifico', w: 0.6 }, { kind: 'placa-horno', w: 0.6 }, { kind: 'cajones', w: 0.6 }, { kind: 'lavavajillas', w: 0.45 }, { kind: 'fregadero', w: r2(ALT_X1 - X_BANO_PB - TP / 2 - 2.25) }],
    note: 'Cocina contra el frontal B, entre el baño y la escalera (propuesta).' }),
  ps({ id: 'ps-isla', type: 'isla', label: 'Isla de obra', roomId: 'dia', x: 4.4, y: 3.5, w: 1.6, d: 0.95, h: 0.9, rot: 0 }),
  ...[3.95, 4.4, 4.85].map((x, i) => ps({ id: `ps-taburete-${i + 1}`, type: 'taburete', label: 'Taburete', roomId: 'dia', x, y: 2.8, w: 0.38, d: 0.38, h: 0.65, rot: 0 })),
  ps({ id: 'ps-mesa-comedor', type: 'mesa', label: 'Mesa de comedor (6 plazas)', roomId: 'dia', x: 9.9, y: 1.85, w: 2.0, d: 0.9, h: 0.75, rot: 0, color: '#8d5c3c', note: 'Mesa de comedor junto al ventanal (propiedad), para seis.' }),
  ...[9.3, 9.9, 10.5].flatMap((x, i) => [-1, 1].map((side, k) => ps({ id: `ps-silla-${i * 2 + k + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x, y: r2(1.85 + side * 0.65), w: 0.44, d: 0.44, h: 0.82, rot: side < 0 ? 0 : 180 }))),
  ps({ id: 'ps-banera', type: 'banera', label: 'Bañera 170 × 75', roomId: 'bano-alto', x: 9.08, y: r2(y0 + 0.42), w: 1.7, d: 0.75, h: 0.6, rot: 0 }),
  ps({ id: 'ps-lavabo-alto', type: 'lavabo', label: 'Lavabo de obra (planta alta)', roomId: 'bano-alto', x: r2(X_PS_DORM2 - TP / 2 - 0.28), y: 2.6, w: 1.05, d: 0.55, h: 0.85, rot: 90 }),
  ps({ id: 'ps-inodoro-alto', type: 'inodoro', label: 'Inodoro (planta alta)', roomId: 'bano-alto', x: r2(X_PS_BANO + TP / 2 + 0.33), y: 2.4, w: 0.38, d: 0.65, h: 0.42, rot: 270 }),
  ps({ id: 'ps-cama-dorm-2', type: 'cama', label: 'Cama 150 × 200 (dormitorio 2)', roomId: 'dorm-2', x: r2(X_PS_DORM2 + TP / 2 + 1.0), y: 2.35, w: 1.5, d: 2.0, h: 0.55, rot: 270 }),
  ps({ id: 'ps-armario-dorm-2', type: 'armario', label: 'Armario (dormitorio 2)', roomId: 'dorm-2', x: r2(X_PS_DORM3 - TP / 2 - 0.25), y: 1.6, w: 1.6, d: 0.5, h: 2.1, rot: 90 }),
  ps({ id: 'ps-cama-dorm-3', type: 'cama', label: 'Cama 150 × 200 (dormitorio 3)', roomId: 'dorm-3', x: r2(x1 - 1.0), y: 2.9, w: 1.5, d: 2.0, h: 0.55, rot: 90 }),
  ps({ id: 'ps-armario-dorm-3', type: 'armario', label: 'Armario (dormitorio 3)', roomId: 'dorm-3', x: r2(X_PS_DORM3 + TP / 2 + 0.25), y: 1.4, w: 1.6, d: 0.5, h: 2.1, rot: 270 }),
  ps({ id: 'ps-escritorio-dorm-3', type: 'mesa', label: 'Escritorio (dormitorio 3)', roomId: 'dorm-3', x: 14.6, y: r2(y0 + 0.32), w: 1.2, d: 0.6, h: 0.75, rot: 0, color: '#8d5c3c' }),
  // escalera central (propuesta, 11/12/2026)
  ec({ id: 'ec-encimera', type: 'encimera', label: 'Cocina', roomId: 'dia', x: r2((X_BANO_PB + TP / 2 + EC_X0 - 0.15) / 2), y: r2(YB - 0.3), w: r2(EC_X0 - 0.15 - X_BANO_PB - TP / 2), d: 0.6, h: 0.9, rot: 180,
    modules: [{ kind: 'frigorifico', w: 0.6 }, { kind: 'placa-horno', w: 0.6 }, { kind: 'cajones', w: 0.6 }, { kind: 'lavavajillas', w: 0.45 }, { kind: 'fregadero', w: 0.6 }, { kind: 'cajones', w: r2(EC_X0 - 0.15 - X_BANO_PB - TP / 2 - 2.85) }],
    note: 'Cocina contra el frontal B, entre el baño y la escalera (propuesta).' }),
  ec({ id: 'ec-isla', type: 'isla', label: 'Isla de obra', roomId: 'dia', x: 5.2, y: 3.5, w: 2.0, d: 0.95, h: 0.9, rot: 0 }),
  ...[4.6, 5.2, 5.8].map((x, i) => ec({ id: `ec-taburete-${i + 1}`, type: 'taburete', label: 'Taburete', roomId: 'dia', x, y: 2.8, w: 0.38, d: 0.38, h: 0.65, rot: 0 })),
  ec({ id: 'ec-mesa-comedor', type: 'mesa', label: 'Mesa de comedor (6 plazas)', roomId: 'dia', x: 10.4, y: 1.85, w: 2.0, d: 0.9, h: 0.75, rot: 0, color: '#8d5c3c' }),
  ...[9.8, 10.4, 11.0].flatMap((x, i) => [-1, 1].map((side, k) => ec({ id: `ec-silla-${i * 2 + k + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x, y: r2(1.85 + side * 0.65), w: 0.44, d: 0.44, h: 0.82, rot: side < 0 ? 0 : 180 }))),
  ec({ id: 'ec-banera', type: 'banera', label: 'Bañera 170 × 75', roomId: 'bano-alto', x: r2((EC_X_SUITE + EC_X0) / 2), y: r2(YB - 0.42), w: 1.7, d: 0.75, h: 0.6, rot: 0 }),
  ec({ id: 'ec-lavabo-alto', type: 'lavabo', label: 'Lavabo de obra (planta alta)', roomId: 'bano-alto', x: r2(EC_X0 - TP - 0.29), y: 2.7, w: 1.05, d: 0.55, h: 0.85, rot: 90 }),
  ec({ id: 'ec-inodoro-alto', type: 'inodoro', label: 'Inodoro (planta alta)', roomId: 'bano-alto', x: r2(EC_X_SUITE + TP / 2 + 0.33), y: 2.6, w: 0.38, d: 0.65, h: 0.42, rot: 270 }),
  ec({ id: 'ec-cama-dorm-2', type: 'cama', label: 'Cama 150 × 200 (dormitorio 2)', roomId: 'dorm-2', x: 10.9, y: r2(YB - 1.0), w: 1.5, d: 2.0, h: 0.55, rot: 180 }),
  ec({ id: 'ec-armario-dorm-2', type: 'armario', label: 'Armario (dormitorio 2)', roomId: 'dorm-2', x: r2(EC_X_DORM3 - TP / 2 - 0.25), y: 2.6, w: 1.6, d: 0.5, h: 2.1, rot: 90 }),
  ec({ id: 'ec-cama-dorm-3', type: 'cama', label: 'Cama 150 × 200 (dormitorio 3)', roomId: 'dorm-3', x: 14.3, y: r2(YB - 1.0), w: 1.5, d: 2.0, h: 0.55, rot: 180 }),
  // armario que esconde el tubo de humos de la estufa del salón (estufa en rx(14.43), y 0,9), contra el frontal A
  ec({ id: 'ec-armario-dorm-3', type: 'armario', label: 'Armario con el tubo de la estufa dentro (dormitorio 3)', roomId: 'dorm-3', x: rx(14.43), y: r2(y0 + 0.4), w: 1.6, d: 0.8, h: 2.4, rot: 0, note: 'Decisión de la propiedad (11/12/2026): el tubo de humos de la estufa del salón sube por dentro de este armario, que llega hasta el techo, y sale por la cubierta. Pendiente: tubo de doble pared aislado, distancias a materiales combustibles según el fabricante, registro para limpieza y paso por el forjado.' }),
  ec({ id: 'ec-escritorio-dorm-3', type: 'mesa', label: 'Escritorio (dormitorio 3)', roomId: 'dorm-3', x: r2(EC_X_DORM3 + TP / 2 + 0.32), y: 2.4, w: 1.2, d: 0.6, h: 0.75, rot: 270, color: '#8d5c3c' }),
  // vinoteca y escalera de caracol (plano R11 de la propiedad, 17/12/2026)
  cr({ id: 'cr-vinoteca', type: 'vinoteca', label: 'Vinoteca de 1,80 m', roomId: 'dia', x: r2(x0 + 0.18), y: 1.25, w: 1.8, d: 0.35, h: 2.2, rot: 270,
    note: 'Plano R11 de la propiedad: vinoteca (2 m en el plano; 1,80 m al alargar el baño, 17/12) contra el lateral del cuarto técnico, con malla metálica, grava clara y luz indirecta. Fondo (≈0,35 m) y altura (2,20 m) medidos en el dibujo o supuestos; capacidad y climatización por definir.' }),
  // inodoro y lavabo pegados a la pared de la sala de máquinas (decisión de la propiedad, 28/12/2026): lavabo junto a la entrada, inodoro en medio, ducha al fondo
  cr({ id: 'cr-inodoro', type: 'inodoro', label: 'Inodoro', roomId: 'bano', x: r2(x0 + 0.33), y: 3.99, w: 0.38, d: 0.65, h: 0.42, rot: 270, note: 'Pegado a la pared de la sala de máquinas (decisión de la propiedad, 28/12/2026).' }),
  cr({ id: 'cr-ducha', type: 'ducha', label: 'Ducha de lado a lado · un rociador en cada punta', roomId: 'bano', x: r2((x0 + CR_X_BANO - TP / 2) / 2), y: r2(y1 - 0.45), w: r2(CR_X_BANO - TP / 2 - x0), d: 0.9, h: 2.0, rot: 0, note: 'Decisión de la propiedad (28/12/2026): la ducha ocupa el fondo del baño de lado a lado (2,00 m, de la pared de la sala de máquinas al tabique de la cocina), con un rociador en cada punta. Fondo de 0,90 m (supuesto) para dejar paso libre junto al inodoro.' }),
  cr({ id: 'cr-lavabo', type: 'lavabo', label: 'Lavabo', roomId: 'bano', x: r2(x0 + 0.28), y: 2.85, w: 0.8, d: 0.55, h: 0.85, rot: 270, note: 'Pegado a la pared de la sala de máquinas, junto a la entrada (decisión de la propiedad, 28/12/2026).' }),
  cr({ id: 'cr-cocina-lateral', type: 'encimera', label: 'Cocina (lateral, contra el baño)', roomId: 'dia', x: r2(CR_COC_X0 + 0.3), y: r2((CR_Y_BANO + TP / 2 + y1 - 0.6) / 2), w: r2(y1 - 0.6 - CR_Y_BANO - TP / 2), d: 0.6, h: 0.9, rot: 270,
    modules: [{ kind: 'cajones', w: 1.14 }, { kind: 'placa-horno', w: 0.8, placa: [0.8, 0.5] }, { kind: 'frigorifico', w: 0.7 }],
    note: 'Plano R11: cocina en L; el lateral, con la nevera y la placa vitrocerámica de 80 × 50 cm (decisión de la propiedad, 17/12), va contra el tabique del baño y se alarga hasta alinearse con la isla (2,64 m).' }),
  cr({ id: 'cr-cocina-frente', type: 'encimera', label: 'Frente de cocina', roomId: 'dia', x: r2((CR_COC_X0 + CR_COC_X1) / 2), y: r2(y1 - 0.3), w: r2(CR_COC_X1 - CR_COC_X0), d: 0.6, h: 0.9, rot: 180,
    modules: [{ kind: 'cajones', w: 1.2 }, { kind: 'fregadero', w: 0.7 }, { kind: 'lavavajillas', w: 0.6 }, { kind: 'cajones', w: 0.7 }],
    note: 'Plano R11: frente de cocina de 3,30 m (con el tabique) contra el frontal B, con el fregadero (LV); queda a 0,10 m del caracol. Lavavajillas y cajones propuestos.' }),
  cr({ id: 'cr-isla', type: 'isla', label: 'Isla con punto de agua', roomId: 'dia', x: CR_ISLA[0], y: CR_ISLA[1], w: 1.8, d: 0.9, h: 0.9, rot: 0, note: 'Isla de 1,80 × 0,90 m con punto de agua (decisión de la propiedad, 17/12; el plano R11 dibujaba ≈1,16 × 0,92 m), con taburetes.' }),
  ...[-0.55, 0, 0.55].map((dx, i) => cr({ id: `cr-taburete-${i + 1}`, type: 'taburete', label: 'Taburete', roomId: 'dia', x: r2(CR_ISLA[0] + dx), y: r2(CR_ISLA[1] - 0.46 - 0.3), w: 0.38, d: 0.38, h: 0.65, rot: 0 })),
  cr({ id: 'cr-mesa-comedor', type: 'mesa', label: 'Mesa de comedor (6 plazas)', roomId: 'dia', x: CR_MESA[0], y: CR_MESA[1], w: 1.0, d: 2.0, h: 0.75, rot: 0, color: '#8d5c3c', note: 'Plano R11: mesa de ≈1,00 × 2,00 m perpendicular al ventanal, con seis sillas.' }),
  ...[-0.6, 0, 0.6].flatMap((dy, i) => [-1, 1].map((side, k) => cr({ id: `cr-silla-${i * 2 + k + 1}`, type: 'silla', label: 'Silla de comedor', roomId: 'dia', x: r2(CR_MESA[0] + side * 0.72), y: r2(CR_MESA[1] + dy), w: 0.44, d: 0.44, h: 0.82, rot: side < 0 ? 270 : 90 }))),
  cr({ id: 'cr-sofa-b', onlyIf: { plantaAlta: 'caracol', salon: 'sofa-l' }, type: 'sofa-l', label: 'Sofá en L (frontal B)', roomId: 'dia', x: r2((12.3 + x1 - 0.65) / 2), y: r2(YB - 0.43), w: r2(x1 - 0.65 - 12.3), d: 0.85, h: 0.8, rot: 180, note: 'Plano R11: tramo del sofá en L contra el frontal B, desde ≈12,3 m hasta el tramo del lateral.' }),
  // planta alta (R11): dos dormitorios hacia el caracol y el baño en la esquina derecha (propiedad, 17/12/2026)
  cr({ id: 'cr-cama-dorm-2', type: 'cama', label: 'Cama 150 × 200 (dormitorio 2)', roomId: 'dorm-2', x: r2(CR_X_DORM2 - TP / 2 - 1.0), y: 2.4, w: 1.5, d: 2.0, h: 0.55, rot: 90 }),
  cr({ id: 'cr-armario-dorm-2', type: 'armario', label: 'Armario (dormitorio 2)', roomId: 'dorm-2', x: r2(CR_HUECO_1 + TP + 0.25), y: 2.4, w: 1.6, d: 0.5, h: 2.1, rot: 270 }),
  cr({ id: 'cr-cama-dorm-3', type: 'cama', label: 'Cama 150 × 200 (dormitorio 3)', roomId: 'dorm-3', x: r2(CR_X_BANO_ALTO - TP / 2 - 1.0), y: 2.4, w: 1.5, d: 2.0, h: 0.55, rot: 90 }),
  cr({ id: 'cr-armario-dorm-3', type: 'armario', label: 'Armario (dormitorio 3)', roomId: 'dorm-3', x: r2(CR_X_DORM2 + TP / 2 + 0.25), y: 2.4, w: 1.6, d: 0.5, h: 2.1, rot: 270 }),
  cr({ id: 'cr-escritorio-dorm-3', type: 'mesa', label: 'Escritorio (dormitorio 3)', roomId: 'dorm-3', x: 12.0, y: r2(y0 + 0.32), w: 1.2, d: 0.6, h: 0.75, rot: 0, color: '#8d5c3c' }),
  cr({ id: 'cr-banera', type: 'banera', label: 'Bañera 170 × 75', roomId: 'bano-alto', x: r2(x1 - 0.4), y: 2.95, w: 1.7, d: 0.75, h: 0.6, rot: 90, note: 'Contra el lateral del algarrobo, a continuación de la chimenea (que sube por la esquina del frontal A) y de la bajante de los desagües.' }),
  cr({ id: 'cr-lavabo-alto', type: 'lavabo', label: 'Lavabo de obra (planta alta)', roomId: 'bano-alto', x: r2(CR_X_BANO_ALTO + TP / 2 + 0.28), y: 2.95, w: 1.05, d: 0.55, h: 0.85, rot: 270 }),
  cr({ id: 'cr-inodoro-alto', type: 'inodoro', label: 'Inodoro (planta alta)', roomId: 'bano-alto', x: r2(CR_X_BANO_ALTO + TP / 2 + 0.33), y: 1.4, w: 0.38, d: 0.65, h: 0.42, rot: 270, note: 'Contra el tabique del dormitorio 3, para dejar libre la puerta de cristal del frontal A.' }),
  cr({ id: 'cr-chimenea', type: 'chimenea-obra', label: 'Chimenea de obra', roomId: 'dia', x: r2(x1 - 0.33), y: r2(y0 + 0.75), w: 1.5, d: 0.65, h: r2(H_TOTAL - PB_EL), rot: 90,
    note: 'Plano R11: chimenea en el rincón del lateral derecho y el frontal A (la misma pieza que la variante de chimenea de obra). Atraviesa la planta alta por el rincón del dormitorio 3 hasta la cubierta. Hogar, salida de humos y estructura por definir.' }),
  f({ id: 'burra-altell', type: 'armario', open: true, label: 'Burra abierta de madera (propuesta)', roomId: 'altell', x: 0.56, y: 2.9, w: 1.5, d: 0.5, h: 1.8, rot: 270, status: 'propuesto', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover. Armario abierto contra el lateral izquierdo, al lado de la cama.' }),
];

const water = (id: string, levelId: string, p: Vec2, note: string, sourceId = S.planta): Trace => ({ id, levelId, label: 'Punto de agua (×)', cross: p, sourceId, note });
const traces: Trace[] = [
  water('x-ducha', 'pb', [cx(3.72), 2.3], 'Marca «×» del boceto junto al tabique del dormitorio, en el baño. Con la nueva distribución queda junto al inodoro.'),
  { id: 'isla-boceto', levelId: 'pb', kind: 'nota', label: 'Isla del boceto', sourceId: S.planta, points: [[cx(8.05), 1.55], [cx(9.55), 1.55], [cx(9.55), 3.2], [cx(8.05), 3.2]], closed: true, note: 'Rectángulo de ≈1,55 × 1,65 m dibujado como isla. Con ese fondo quedaría poco paso hasta la cocina; la propuesta lo reduce a 0,95 m.' },
  water('x-frontal-a', 'pb', [cx(4.65), y0], 'Sobre la línea del frontal A en el tramo del baño.'),
  water('x-cocina-1', 'pb', [cx(7.57), r2(YB - 0.6)], 'En el borde de la encimera.'),
  water('x-cocina-2', 'pb', [cx(8.35), r2(YB - 0.6)], 'En el borde de la encimera.'),
  water('x-altell', 'altell', [cx(0.6), 0.6], 'Junto a la esquina del lateral izquierdo y el frontal A.', S.altell),
  { id: 'doble-altura', levelId: 'altell', kind: 'nota', label: 'Doble altura (cocina y estar)', sourceId: S.prop, points: [[rx(10.7), 2.46]], note: 'Zona de día de doble altura (propiedad).' },
  /**
   * Obra vista desde el dron (cenital del 28/12/2026) y foto del muro de la entrada: posiciones aproximadas (±0,30 m), medidas
   * sobre la foto a escala con el largo y el ancho de la casa; hay que confirmarlas con el metro antes de tapar.
   */
  // medidas de la propiedad en obra (28/12/2026), entre caras de bloque (en el modelo el bloque está a 0,20 de la fachada)
  { id: 'obra-bajante', levelId: 'pb', kind: 'obra', label: 'Bajante Ø 110 (2,44 · 2,88)', labelAt: [15.0, 3.05], sourceId: S.prop, circle: { c: [16.07, 2.7], r: 0.055 }, note: 'Tubo de desagüe de la planta alta (Ø 110) contra el muro del algarrobo: 2,44 m hasta el bloque del frontal A (ventanal) y 2,88 m hasta el del frontal B (puerta), medido en obra por la propiedad (28/12/2026). 2,44 + 2,88 + 0,11 = 5,43 m entre bloques, igual que el modelo.' },
  { id: 'obra-tubo-saneamiento', levelId: 'pb', kind: 'obra', label: 'Saneamiento Ø 110 (≈)', sourceId: S.prop, points: [[16.07, 2.7], [4.46, 2.06], [0.35, 2.1]], note: 'Tubo gris enterrado a lo largo de la casa desde la bajante del muro del algarrobo (medida en obra) hasta el lateral de la sala de máquinas. Diámetro ≈ Ø 110, el mismo que la bajante (estimado, sin leer la inscripción). En la zanja hay al menos dos uniones en T (fotos obra-176 y obra-180); una es la del desagüe de la isla y la otra está sin situar. El recorrido intermedio sale de la foto cenital del dron (±0,30 m).' },
  { id: 'obra-extractor-isla', levelId: 'pb', kind: 'obra', label: 'Extractor Ø 125 ≈ (4,33 · 2,40)', labelAt: [3.65, 3.62], sourceId: S.prop, points: [[4.59, 3.17], [0.41, 4.89]], note: 'Tubo del extractor de la isla: sube dentro de la isla a 4,33 m del bloque de la pared de la sala de máquinas y 2,40 m del bloque del frontal B (puerta), medido en obra por la propiedad (28/12/2026). Diámetro ≈ Ø 125, estimado comparándolo con el desagüe de Ø 40 que tiene al lado (foto obra-173): falta leer la inscripción. Va por el suelo con un codo hacia la esquina del frontal B con la sala de máquinas; ese recorrido sale de las fotos (±0,30 m).' },
  { id: 'obra-extractor-isla-boca', levelId: 'pb', kind: 'obra', label: '', sourceId: S.prop, circle: { c: [4.59, 3.17], r: 0.07 }, note: 'Boca del tubo del extractor de la isla.' },
  { id: 'obra-desague-isla', levelId: 'pb', kind: 'obra', label: 'Desagüe isla Ø 40', sourceId: S.prop, points: [[4.7, 2.8], [4.7, 2.12]], note: 'Desagüe de la isla (PVC-U DN 40, leído en el tubo): sube a ≈0,40 m del tubo del extractor, hacia el frontal A, y baja al tubo de saneamiento. Posición sacada de las fotos (±0,20 m): falta medirlo.' },
  { id: 'obra-desague-isla-boca', levelId: 'pb', kind: 'obra', label: '', sourceId: S.prop, circle: { c: [4.7, 2.8], r: 0.04 }, note: 'Boca del desagüe de la isla.' },
  { id: 'obra-tubos-algarrobo', levelId: 'pb', kind: 'obra', label: 'Luz y riego, salen al algarrobo (1,56)', labelAt: [15.2, 1.5], sourceId: S.prop, points: [[15.7, 1.76], [16.6, 1.76]], note: 'Dos corrugados rojos (luz y riego del algarrobo) que salen por el muro del algarrobo bajo el XPS a 1,56 m del bloque del frontal A, medido en obra por la propiedad (28/12/2026).' },
  // uniones en T y salidas de los tubos (fotos del 28/12/2026)
  { id: 'obra-t-bajante', levelId: 'pb', kind: 'obra', marca: 'T', label: 'ramal Ø 40 del muro', sourceId: S.prop, points: [[15.85, 2.7]], note: 'Al pie de la bajante de Ø 110 hay un injerto (abrazadera de unión en T) con un ramal de Ø 40 que sale del muro por encima del XPS (fotos obra-171 y obra-172). Diámetros estimados comparando con el tubo de Ø 40 de la isla; posición ±0,30 m.' },
  { id: 'obra-t-isla', levelId: 'pb', kind: 'obra', marca: 'T', label: '', sourceId: S.prop, points: [[4.7, 2.12]], note: 'Unión en T del desagüe de Ø 40 de la isla con el tubo de saneamiento (fotos obra-176 y obra-177). Posición sacada de las fotos (±0,30 m).' },
  { id: 'obra-sale-saneamiento', levelId: 'pb', kind: 'obra', marca: 'salida', label: 'sale a la sala de máquinas ≈', sourceId: S.prop, points: [[0.8, 2.1], [0.05, 2.1]], note: 'El tubo de saneamiento llega por la zanja hasta el muro de la sala de máquinas y sale por él (fotos obra-179 y obra-185). Por dónde sigue al otro lado (hacia la fosa) no se ve en las fotos.' },
  { id: 'obra-sale-extractor', levelId: 'pb', kind: 'obra', marca: 'salida', label: 'sale ≈', sourceId: S.prop, points: [[0.9, 4.7], [0.05, 5.05]], note: 'El tubo del extractor de la isla va por el suelo hasta la esquina del frontal B con la sala de máquinas y sale por ahí (foto obra-185). Punto de salida estimado (±0,30 m): falta medirlo.' },
  { id: 'obra-sale-algarrobo', levelId: 'pb', kind: 'obra', marca: 'salida', label: '', sourceId: S.prop, points: [[15.9, 1.76], [16.75, 1.76]], note: 'Los corrugados de luz y riego salen por el muro del algarrobo bajo el XPS, a 1,56 m del bloque del frontal A (medido).' },
  // desagües previstos del baño de abajo (inodoro y lavabo contra la pared de la sala de máquinas, 28/12/2026): aún no hechos
  { id: 'prev-desague-wc', levelId: 'pb', kind: 'obra', propuesto: true, label: 'Desagüe WC Ø 110 (previsto)', labelAt: [1.25, 3.38], sourceId: S.prop, points: [[0.5, 3.99], [0.5, 2.1]], note: 'Previsto, no hecho: el inodoro suspendido va contra la pared de la sala de máquinas (eje a 3,69 m del bloque del frontal A en el modelo) y su desagüe de Ø 110 baja pegado a esa pared hasta el tubo de saneamiento, que pasa a ≈2,1 m del frontal A. Pendiente de replantear en obra con el fontanero: pendiente mínima del 2 %.' },
  { id: 'prev-desague-wc-boca', levelId: 'pb', kind: 'obra', propuesto: true, label: '', sourceId: S.prop, circle: { c: [0.5, 3.99], r: 0.055 }, note: 'Boca del desagüe del inodoro (prevista).' },
  { id: 'prev-desague-lavabo', levelId: 'pb', kind: 'obra', propuesto: true, label: 'Lavabo Ø 40 (previsto)', labelAt: [1.3, 2.72], sourceId: S.prop, points: [[0.42, 2.85], [0.5, 2.85]], note: 'Previsto, no hecho: desagüe de Ø 40 del lavabo, que sale de la pared de la sala de máquinas y entra en el desagüe del inodoro con una T.' },
  { id: 'prev-desague-lavabo-boca', levelId: 'pb', kind: 'obra', propuesto: true, label: '', sourceId: S.prop, circle: { c: [0.42, 2.85], r: 0.03 }, note: 'Boca del desagüe del lavabo (prevista).' },
  { id: 'prev-desague-ducha', levelId: 'pb', kind: 'obra', propuesto: true, label: 'Ducha (previsto)', labelAt: [1.3, 5.2], sourceId: S.prop, points: [[1.9, 5.45], [0.7, 5.45], [0.5, 5.25], [0.5, 3.99]], note: 'Previsto, no hecho: sumidero lineal de la ducha junto al muro del frontal B; su desagüe va hasta la pared de la sala de máquinas y se une al del inodoro. Diámetro por definir con el fontanero.' },
  { id: 'prev-t-lavabo', levelId: 'pb', kind: 'obra', marca: 'T', label: '', sourceId: S.prop, points: [[0.5, 2.85]], note: 'Unión prevista del desagüe del lavabo con el del inodoro.' },
  { id: 'prev-t-bano', levelId: 'pb', kind: 'obra', marca: 'T', label: '', sourceId: S.prop, points: [[0.5, 2.1]], note: 'Unión prevista del desagüe del baño con el tubo de saneamiento, junto a la pared de la sala de máquinas. Puede que ya exista: en la foto obra-180 hay una T en la zanja sin situar.' },
  { id: 'obra-tubo-porche', levelId: 'pb', kind: 'obra', label: 'Tubo vertical (≈)', sourceId: S.prop, circle: { c: [14.44, -0.58], r: 0.12 }, note: 'Tubo vertical abierto en la solera del porche, junto a un tapón rojo en la esquina del frontal A (≈15,4 m). Foto cenital del dron (±0,30 m).' },
  { id: 'obra-pilar-1', levelId: 'pb', kind: 'obra', label: 'Pilar (≈5,60)', sourceId: S.prop, points: [[10.9, 5.68]], note: 'Espera de pilar sobre el muro de la entrada, a ≈1,80 m de la puerta (≈5,60 m de la esquina del algarrobo en obra). Situada en la foto con las marcas de los focos del XPS como escala (±0,15 m).' },
  { id: 'obra-pilar-2', levelId: 'pb', kind: 'obra', label: 'Pilar (≈2,75)', sourceId: S.prop, points: [[13.75, 5.68]], note: 'Espera de pilar sobre el muro de la entrada, a ≈4,65 m de la puerta (≈2,75 m de la esquina del algarrobo en obra). Situada en la foto con las marcas de los focos del XPS como escala (±0,15 m).' },
];

// ---------- cuarto técnico ----------
/**
 * Cuarto técnico (propiedad, 19/11/2026): 2,66 × 5,43 m por dentro del bloque de 20; quitando ≈10 cm por muro de acabado
 * quedan ≈2,46 × 5,23 m libres. Mismo ancho que la casa (no sobresale): 2,86 m de fondo desde la fachada lateral, muro exterior de 0,30 (20 + 10).
 */
const CT_FONDO = r2(2.66 + 0.2); // 2,66 por dentro + bloque de 20 exterior (el otro bloque es el lateral de la casa)
const CT_X0 = r2(-CT_FONDO);
/** puerta del cuarto técnico: 0,90 m a 0,52 m del muro del frontal A, contados desde el bloque (y = 0,20), medido en obra (propiedad, 21/12) */
const CT_PUERTA_Y = r2(0.2 + 0.52 + 0.45);
/** umbral de la puerta del cuarto técnico a 0,40 m sobre el terreno (medido en obra, propiedad 21/12) */
const CT_PUERTA_UMBRAL = 0.4;
/** desagüe de la fosa: a 1,12 m de la puerta del cuarto técnico (propiedad, 21/12), hacia dentro y alineado con ella */
const CT_DESAGUE: Vec2 = [r2(CT_X0 + 0.2 + 1.12), CT_PUERTA_Y];

// ---------- entorno referido a la casa nueva ----------
/**
 * El entorno (árboles, olivar, camino, Catastro) está referido a la casa antigua: su frontal A en y = 0. La casa nueva crece
 * 0,30 m por el frontal A (propiedad) y el resto hacia el frontal B (5,83 m por fuera), así que, respecto a la fachada A nueva,
 * todo el entorno queda 0,30 m más lejos. El estado actual sigue usando el entorno sin desplazar.
 */
const DY_ENTORNO = 0.3;
const mv = (p: Vec2): Vec2 => [p[0], r2(p[1] + DY_ENTORNO)];
const mvR = (r: [number, number, number, number]): [number, number, number, number] => [r[0], r2(r[1] + DY_ENTORNO), r[2], r2(r[3] + DY_ENTORNO)];
const OLIVOS_FINCA_R: [number, number, number][] = OLIVOS_FINCA.map(([x, y, d]) => [x, r2(y + DY_ENTORNO), d]);
const CAMINO_FINCA_R: Vec2[] = CAMINO_FINCA.map(mv);
const SITE_REFORMA: Site = {
  ...PARCELA,
  parcela: PARCELA.parcela && { ...PARCELA.parcela, poligono: PARCELA.parcela.poligono.map(mv) },
  edificioCatastro: PARCELA.edificioCatastro && { ...PARCELA.edificioCatastro, poligono: PARCELA.edificioCatastro.poligono.map(mv) },
  olives: { ...PARCELA.olives, clear: mvR(PARCELA.olives.clear), fijos: OLIVOS_FINCA_R, zonaFoto: PARCELA.olives.zonaFoto?.map(mv) },
  trees: PARCELA.trees.map((t) => ({ ...t, c: mv(t.c), copa: t.copa && { ...t.copa, yMin: t.copa.yMin == null ? undefined : r2(t.copa.yMin + DY_ENTORNO), yMax: t.copa.yMax == null ? undefined : r2(t.copa.yMax + DY_ENTORNO) } })),
  acceso: PARCELA.acceso && { ...PARCELA.acceso, entrada: mv(PARCELA.acceso.entrada), camino: PARCELA.acceso.camino.map(mv), exterior: PARCELA.acceso.exterior?.map(mv), esquina: PARCELA.acceso.esquina && mv(PARCELA.acceso.esquina) },
  pavements: PARCELA.pavements.map((p) => ({ ...p, rect: mvR(p.rect) })),
};

// ---------- exterior: solera en L y comedor bajo el algarrobo (decisiones confirmadas; medidas propuestas) ----------
/** algarrobo: medido por la propiedad (16/10/2026), tronco a 2,64 m del lateral derecho y a 3,50 m del frontal B; +0,50 m de radio del tronco */
const ALGARROBO_TRONCO_R = 0.5;
// medido desde el frontal B antiguo (y = 5,22 en el entorno, 5,52 respecto a la casa nueva)
const ALGARROBO: Vec2 = [r2(L + 2.64 + ALGARROBO_TRONCO_R), r2(DY_ENTORNO + 5.22 - 3.5 - ALGARROBO_TRONCO_R)];
/**
 * solera en L (propiedad): tramo a lo largo de todo el frontal A, el de la cristalera, de punta a punta,
 * y tramo de 4 m en el lateral del algarrobo; sin solera en el frontal B (puerta de entrada).
 */
const SOL_LATERAL = 4;
/** fondo del tramo del frontal A, el de la cristalera: 6,00 m, decidido (propiedad, 11/11/2026; antes 5,00 y 3,40 m) */
const SOL_TRASERA = 6.0;
/** fondo del porche de la cristalera: se mantiene en 3,40 m (la solera sigue 1,60 m más allá, al sol) */
const PORCHE_FONDO = 3.4;
/** olivo grande medido que queda dentro de la solera de 6 m: alcorque alrededor del tronco (el pequeño se ha quitado) */
const OLIVO_GRANDE = SITE_REFORMA.trees.find((t) => t.id === 'olivo-cristalera')!.c;
/** el porche cubre toda la solera del frontal A, hasta el dormitorio (propiedad, 10/10/2026) */
const PORCHE_X0 = 0;
/**
 * solera de la entrada, decidida: ≈2 m de fondo desde el algarrobo hasta la puerta de entrada (propiedad, 11/11/2026).
 * Alargada hasta el acceso a 8 m del plano R11 (propiedad, 17/12/2026): empieza 0,20 m antes de esa puerta (antes, en 9,60 m).
 */
const SOL_INV: [number, number, number, number] = [r2(Math.min(X_PUERTA, CR_PUERTA_X) - 0.2), W, r2(L + SOL_LATERAL), r2(W + 2.0)];
/**
 * escalera de la solera de la cristalera (propiedad, 11/11/2026; será un añadido): ≈2 m de ancho, centrada en el frontal A,
 * para bajar del borde de la solera (a 6 m de la fachada) al terreno. Contrahuellas ≤ 0,17 m y huellas de 0,35 m.
 */
const ESC_SOLERA_ANCHO = 2.0;
const ESC_SOLERA_HUELLA = 0.35;
const fmtNum = (x: number) => (Math.round(x * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2 });
/** Soleras elevadas 0,18 m sobre el terreno (escalón en el borde) y otro escalón de 0,18 m hasta el suelo interior (+0,36). */
const SOL_TOP = 0.18;
/** la mesa va justo bajo el algarrobo (propiedad), entre el tronco y el tramo del frontal A: el alcorque y las sillas no se tocan */
// por el lado de la cristalera la copa solo sale 2,00 m de la fachada A (medida de la propiedad): la mesa se acerca al
// tronco lo justo para quedar bajo la copa sin que las sillas pisen el alcorque ni salgan de la solera
const MESA_EXT: Vec2 = [r2(L + 1.52), r2(Math.max(ALGARROBO[1] - 2.72, -SOL_TRASERA + 1.5))];
// ---------------------------------------------------------------- iluminación (propuesta, 25/10/2026)
/** distancia de un punto al rectángulo de la casa con el cuarto técnico */
const dCasa = ([x, y]: Vec2) => Math.hypot(Math.max(CT_X0 - x, 0, x - L), Math.max(-y, 0, y - W));
const dSeg = (p: Vec2, a: Vec2, b: Vec2) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
const dCamino = (p: Vec2) => Math.min(...CAMINO_FINCA_R.slice(1).map((b, i) => dSeg(p, CAMINO_FINCA_R[i], b)));
const APARC: [number, number, number, number] = SITE_REFORMA.pavements.find((p) => p.id === 'aparcamiento')!.rect;
const enAparc = ([x, y]: Vec2) => x > APARC[0] - 0.8 && x < APARC[2] + 0.8 && y > APARC[1] - 0.8 && y < APARC[3] + 0.8;
/** olivos iluminados: los que rodean la casa (≤ 20 m) y los del borde del camino (≤ 6 m), fuera del aparcamiento */
const OLIVOS_LUZ: Vec2[] = OLIVOS_FINCA_R.map(([x, y]) => [x, y] as Vec2).filter((p) => dCasa(p) > 0.6 && !enAparc(p) && (dCasa(p) <= 20 || dCamino(p) <= 6));
/** balizas del camino: cada 4 m, al tresbolillo a 0,8 m del eje */
const BALIZAS: Vec2[] = (() => {
  const out: Vec2[] = [];
  let acc = 0, k = 0;
  for (let i = 1; i < CAMINO_FINCA_R.length; i++) {
    const a = CAMINO_FINCA_R[i - 1], b = CAMINO_FINCA_R[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 1e-6) continue;
    const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    for (let s = (4 - acc) % 4; s <= len; s += 4) {
      const side = k++ % 2 ? 0.8 : -0.8;
      out.push([r2(a[0] + ux * s - uy * side), r2(a[1] + uy * s + ux * side)]);
    }
    acc = (acc + len) % 4;
  }
  return out;
})();
/** foco elegido por la propiedad (11/11/2026): EfectoLED ref. 6181 «Foco exterior empotrable suelo circular inox GU10 Cenit» */
const FOCO_SUELO = 'EfectoLED ref. 6181, inox, GU10';
/** 3 empotrables en la zona del algarrobo, pegados a la fachada lateral (a 0,30 m), repartidos a lo largo de ella (propiedad, 11/11/2026) */
const ALGARROBO_SUELO: Vec2[] = [0.9, 2.6, 4.3].map((y) => [r2(L + 0.3), y] as Vec2);
/**
 * contorno de la casa sobre la solera, cada ≈3 m (propiedad): a 0,40 m del frontal A (el de 6,65 m se corre a 7,15 m para salir
 * de debajo del sofá del porche; sin focos delante de la cristalera de 7 m). Los de la fachada de la entrada van aparte. El lateral del algarrobo lleva sus 3 focos pegados a la fachada.
 */
const CONTORNO_SUELO: Vec2[] = [
  // los dos que caían delante de la cristalera de 7 m se quitan (propiedad, 11/11/2026)
  ...[0.6, 3.63, 7.15, 15.73].map((x) => [x, -0.4] as Vec2),
];
/**
 * fachada de la entrada (frontal B), a 0,30 m de la fachada. Propiedad, 28/12/2026: los dos de la puerta a 0,40 m de cada lado
 * del hueco y desde ahí cada 1,80 m, igual en los dos lados, con las dos esquinas a la misma distancia (1,60 m). Hacia el
 * algarrobo (pared de 7,40 m en obra) cuatro: desde la esquina 1,60 · 3,40 · 5,20 · 7,00, puerta (7,40–8,30). Hacia la sala de
 * máquinas (11 m en obra desde la puerta hasta la pared del final del cuarto técnico) seis: 8,70 · 10,50 · 12,30 · 14,10 · 15,90 ·
 * 17,70, pared a 19,30. La puerta de cristal del baño (≈14,25–14,95, sacada del modelo) queda entre dos focos.
 * En el modelo la pared del algarrobo mide 7,23 m (pendiente de los 22 cm del largo) y esa esquina queda a 1,43 m.
 */
const ENTRADA_PUERTA = 0.4; // distancia de los focos al borde del hueco de la puerta (propiedad, 22/12/2026)
const ENTRADA_PASO = 1.8; // separación entre focos, igual en los dos lados y esquinas iguales (propiedad, 28/12/2026)
const ENTRADA_SUELO: Vec2[] = [
  ...Array.from({ length: 4 }, (_, k) => r2(CR_PUERTA_X + CR_PUERTA_ANCHO + ENTRADA_PUERTA + k * ENTRADA_PASO)),
  ...Array.from({ length: 6 }, (_, k) => r2(CR_PUERTA_X - ENTRADA_PUERTA - k * ENTRADA_PASO)),
].map((x) => [x, r2(W + 0.3)] as Vec2);
const lp = (id: string, label: string, zone: string, kind: LightPoint['kind'], c: Vec2, z: number, watts: number, extra: Partial<LightPoint> = {}): LightPoint => ({ id, label, zone, kind, c, z: r2(z), watts, ...extra });
const ALT_EL = r2(PB_EL + ALTELL);
const LIGHTING: LightingPlan = {
  beamLeds: { sides: 1, wattsPerM: 9, kelvin: 2700, note: 'Tira LED de 24 V, 2700 K y CRI ≥ 90 en perfil de aluminio con difusor opal, en la cara lateral alta de cada viga (una cara): baña cada bovedilla de terracota de abajo arriba. Regulable por zonas (salón, comedor, cocina y altell) desde KNX. Hay que dejar tubos y cajas antes de cerrar la cubierta (fase 1).',
    // tramos de vigas por zona (límite comedor/salón propuesto a 12,40 m, entre la mesa y el sofá)
    zones: [
      { zone: 'Vigas · altell y dormitorio', x0: 0, x1: 6.0 },
      { zone: 'Vigas · cocina', x0: 6.0, x1: 10.4 },
      { zone: 'Vigas · comedor', x0: 10.4, x1: 12.4 },
      { zone: 'Vigas · salón', x0: 12.4, x1: L },
    ] },
  points: [
    // interior
    lp('col-comedor', 'Colgante sobre la mesa del comedor', 'Comedor', 'colgante', [11.45, 1.7], PB_EL + 0.75 + 0.7, 12),
    lp('apl-salon-1', 'Aplique de luz hacia arriba', 'Salón', 'aplique', [16.0, 1.3], PB_EL + 1.8, 8),
    lp('apl-salon-2', 'Aplique de luz hacia arriba', 'Salón', 'aplique', [14.4, 4.6], PB_EL + 1.8, 8),
    ...[0, 1, 2, 3, 4, 5].map((i) => lp(`bal-esc-${i + 1}`, 'Baliza de escalera', 'Escalera', 'baliza-escalera', [5.97, r2(1.6 + i * 0.5)], PB_EL + 0.3 + i * 0.4, 1)),
    lp('espejo-bano', 'Línea de luz sobre el espejo', 'Baño', 'tira', [5.86, 2.25], PB_EL + 1.95, 10, { b: [5.86, 3.1] }),
    lp('apl-altell-1', 'Aplique del altell', 'Altell', 'aplique', [1.6, 4.6], ALT_EL + 1.6, 6),
    lp('apl-altell-2', 'Aplique del altell', 'Altell', 'aplique', [4.6, 4.6], ALT_EL + 1.6, 6),
    // porche
    lp('tira-porche', 'Tira LED oculta en la viga del porche (hacia el cañizo)', 'Porche', 'tira', [0.4, -3.0], H_VENTANAL + PB_EL - 0.02, 9 * 15.7, { b: [16.1, -3.0], aim: H_VENTANAL + PB_EL + 0.3 }),
    ...[4.4, 8.2, 12.0].map((x, i) => lp(`col-porche-${i + 1}`, 'Colgante de exterior del porche', 'Porche', 'colgante', [x, -1.7], 2.35, 8)),
    // árboles
    // focos empotrados en la solera (EfectoLED ref. 6181, propiedad 11/11/2026): 3 en la zona del algarrobo, pegados a la fachada lateral
    ...ALGARROBO_SUELO.map((c, i) => lp(`suelo-algarrobo-${i + 1}`, `Foco empotrable de suelo junto a la fachada lateral, zona del algarrobo (${FOCO_SUELO})`, 'Algarrobo', 'empotrable-suelo', c, SOL_TOP, 5, { aim: 4.0 })),
    // escalera de la cristalera (propiedad, 11/11/2026): tira LED oculta bajo el canto de la solera y de cada peldaño
    ...Array.from({ length: Math.max(2, Math.ceil(SOL_TOP / 0.17)) }, (_, i) => {
      const n = Math.max(2, Math.ceil(SOL_TOP / 0.17));
      const y = r2(-SOL_TRASERA - ESC_SOLERA_HUELLA * i);
      const x0 = r2(L / 2 - ESC_SOLERA_ANCHO / 2 + 0.05);
      return lp(`tira-escalera-solera-${i + 1}`, i === 0 ? 'Tira LED bajo el canto de la solera (escalera)' : `Tira LED bajo el canto del peldaño ${i} (escalera)`, 'Escalera de la solera', 'tira', [x0, y], r2(SOL_TOP * (n - i) / n - 0.03), 5 * 1.9, { b: [r2(x0 + 1.9), y] });
    }),
    // y por el contorno de la casa, cada ≈3 m sobre la solera, bañando la fachada
    ...CONTORNO_SUELO.map((c, i) => lp(`suelo-contorno-${i + 1}`, `Foco empotrable de suelo (${FOCO_SUELO})`, 'Contorno de la casa', 'empotrable-suelo', c, SOL_TOP, 5, { aim: 4.0 })),
    ...ENTRADA_SUELO.map((c, i) => lp(`suelo-entrada-${i + 1}`, `Foco empotrable de suelo, fachada de la entrada (${FOCO_SUELO})`, 'Contorno de la casa', 'empotrable-suelo', c, c[0] >= CR_PUERTA_X - 0.2 ? SOL_TOP : 0, 5, { aim: 4.0 })),
    ...SITE_REFORMA.trees.filter((t) => t.id === 'olivo-cristalera').map((t) => lp(`pin-${t.id}`, 'Foco de pincho al olivo', 'Olivos', 'pincho-arbol', [r2(t.c[0] - 0.7), r2(t.c[1] - 0.5)], 0.23, 5, { aim: (t.h ?? 5) * 0.7 })),
    ...OLIVOS_LUZ.map((c, i) => lp(`pin-olivo-${i + 1}`, 'Foco de pincho al olivo', 'Olivos', 'pincho-arbol', [r2(c[0] - 0.8), r2(c[1] - 0.4)], 0.05, 5, { aim: 3.2 })),
    // camino y entrada
    ...BALIZAS.map((c, i) => lp(`bal-camino-${i + 1}`, 'Baliza del camino', 'Camino', 'baliza-camino', c, 0.05, 3)),
    // cadena de lluvia y cuarto técnico
    lp('rasante-cadena', 'Foco rasante a la cadena de tejas', 'Fachada de la entrada', 'rasante', [r2(CT_X0 + 0.2), r2(W + 0.35)], 0.05, 5, { aim: r2(PB_EL + ALTELL - 0.05) }),
    lp('estanca-cuarto', 'Luz estanca con sensor sobre la puerta del cuarto técnico', 'Cuarto técnico', 'estanca', [r2(CT_X0 - 0.05), CT_PUERTA_Y], 2.35, 10),
  ],
  // circuitos propuestos (25/10/2026): uno por escena; los LED de 24 V, con su fuente y un canal regulable KNX por zona
  circuits: [
    { id: 'A1', label: 'A1 · LED vigas cocina', zones: ['Vigas · cocina'], control: 'Canal KNX regulable (fuente 24 V)' },
    { id: 'A2', label: 'A2 · LED vigas comedor', zones: ['Vigas · comedor'], control: 'Canal KNX regulable (fuente 24 V)' },
    { id: 'A3', label: 'A3 · LED vigas salón', zones: ['Vigas · salón'], control: 'Canal KNX regulable (fuente 24 V)' },
    { id: 'A4', label: 'A4 · LED vigas altell y dormitorio', zones: ['Vigas · altell y dormitorio'], control: 'Canal KNX regulable (fuente 24 V)' },
    { id: 'A5', label: 'A5 · Colgante y apliques del día', zones: ['Comedor', 'Salón'], control: 'Canal KNX regulable' },
    { id: 'A6', label: 'A6 · Escalera, altell y espejo del baño', zones: ['Escalera', 'Altell', 'Baño'], control: 'KNX: escalera con detector; altell y espejo con pulsador' },
    { id: 'E1', label: 'E1 · Porche', zones: ['Porche'], control: 'Canal KNX regulable', exterior: true },
    { id: 'E2', label: 'E2 · Fachada de la entrada y cuarto técnico', zones: ['Fachada de la entrada', 'Cuarto técnico'], control: 'Crepuscular + reloj; estanca con detector', exterior: true },
    { id: 'E3', label: 'E3 · Árboles (algarrobo y olivos)', zones: ['Algarrobo', 'Olivos'], control: 'Crepuscular + reloj (apagado a medianoche)', exterior: true },
    { id: 'E5', label: 'E5 · Contorno de la casa y escalera de la solera', zones: ['Contorno de la casa', 'Escalera de la solera'], control: 'Crepuscular + reloj; canal KNX', exterior: true,
      note: 'Focos empotrables de suelo EfectoLED ref. 6181 (propiedad, 11/11/2026): inox 304 y policarbonato, IP67, IK10, GU10 a 220–240 V, Ø 110 mm, corte Ø 103 mm, alto 108 mm, 16,95 €/u en la web (no dice si con IVA), sin bombilla. Bombilla GU10 LED de ≈5 W y 2700 K propuesta. Dejar tubo y caja estanca en cada punto antes de hormigonar la solera, con lecho de grava drenante bajo cada foco. Escalera de la cristalera: tira LED de 24 V, 2700 K, IP67 en perfil de aluminio con difusor, oculta bajo el canto de la solera y de cada peldaño (luz hacia la huella, sin deslumbrar); fuente de 24 V en caja estanca o en el cuarto técnico (propuesta).' },
    { id: 'E4', label: 'E4 · Balizas del camino', zones: ['Camino'], control: 'Crepuscular + reloj', exterior: true },
  ],
  status: 'propuesto',
  note: 'Propuesta del estudio (25/10/2026), sin precios ni modelos concretos: luz cálida de 2700 K y regulable, sin focos empotrados en la volta, encendido por escenas KNX y exterior sin luz hacia el cielo.',
};

const outdoor: Outdoor = {
  pavements: [
    { id: 'grava-comedor', label: 'Transición de grava', rect: [r2(CT_X0 - 0.5), r2(-SOL_TRASERA - 0.5), r2(L + SOL_LATERAL + 0.5), r2(W + 0.5)], joints: 0, status: 'propuesto', note: 'Borde de grava de 0,50 m entre la solera y la tierra; también a lo largo del frontal B y la entrada, que quedan sin solera.' },
    {
      id: 'solera-l-lateral', label: 'Solera en L · tramo lateral', rect: [L, r2(-SOL_TRASERA), r2(L + SOL_LATERAL), W], joints: 2, top: SOL_TOP, permeable: { c: ALGARROBO, r: 1.5 }, status: 'confirmado',
      note: 'Tramo de 4 m junto al lateral derecho, bajo el algarrobo, continuo con el del frontal A y al mismo nivel; termina al ras del frontal B (la propiedad pidió quitar el trozo que sobresalía). La mesa va bajo la copa, entre el tronco y el tramo del frontal A. Se recorta alrededor del tronco para dejar zona permeable sobre las raíces; posición del tronco medida por la propiedad (2,64 m del lateral y 3,50 m del frontal B).',
    },
    {
      id: 'solera-sol-invierno', label: 'Solera de la entrada (sol de invierno)', rect: SOL_INV, joints: 2.2, top: SOL_TOP, status: 'confirmado',
      note: 'Indicación de la propiedad: a la derecha de la puerta de entrada, mirando la fachada, una pequeña zona de solera para tomar el sol en la época de frío (el banco de obra pegado a la pared se quita, propiedad 22/12/2026). El frontal B mira al sur-suroeste: en invierno recibe sol casi todo el día y el muro de 0,60 m guarda calor. Alargada el 17/12/2026 (propiedad) hasta el acceso a 8 m del plano R11: empieza en 8,10 m y sirve a las dos posiciones de la puerta. De cemento claro, como la solera en L, delante de la puerta de entrada (un solo escalón de 0,18 m hasta el interior), unida al paseo y continua con el tramo del algarrobo (propiedad: «la solera delantera la juntaría con la del algarrobo»). Decidida (propiedad, 11/11/2026): ≈2 m de fondo, desde el algarrobo hasta la puerta de entrada (antes se proponían 2,40 m); medida aproximada.',
    },
    // escalera de la cristalera: peldaños intermedios entre la solera y el terreno (con 0,18 m, uno: dos contrahuellas de 0,09 m)
    ...(() => {
      const n = Math.max(2, Math.ceil(SOL_TOP / 0.17));
      const x0 = r2(L / 2 - ESC_SOLERA_ANCHO / 2);
      return Array.from({ length: n - 1 }, (_, i) => ({
        id: `escalera-cristalera-${i + 1}`, label: 'Escalera de la solera de la cristalera (añadido)',
        rect: [x0, r2(-SOL_TRASERA - ESC_SOLERA_HUELLA * (n - 1 - i)), r2(x0 + ESC_SOLERA_ANCHO), r2(-SOL_TRASERA - ESC_SOLERA_HUELLA * (n - 2 - i))] as [number, number, number, number],
        joints: ESC_SOLERA_ANCHO, top: r2((SOL_TOP * (i + 1)) / n), status: 'propuesto' as const,
        note: `Indicación de la propiedad (11/11/2026): escalera de ≈2 m de ancho centrada en la solera de la cristalera, para bajar al terreno; será un añadido al presupuesto (sin precio todavía). Con la solera a ${fmtNum(SOL_TOP)} m sobre el terreno queda ${n - 1 === 1 ? 'un peldaño' : `${n - 1} peldaños`} de ${fmtNum(ESC_SOLERA_HUELLA)} m de huella (contrahuellas de ${fmtNum(SOL_TOP / n)} m); si el terreno baja en ese borde, hacen falta más peldaños: medir el desnivel real.`,
      }));
    })(),
    {
      id: 'solera-l-frontal-a', label: 'Solera en L · tramo del frontal A (cristalera)', rect: [0, r2(-SOL_TRASERA), L, 0], joints: 3.3, top: SOL_TOP, status: 'confirmado',
      // con 6 m de fondo el olivo grande de la cristalera queda dentro: alcorque alrededor del tronco
      pits: [{ c: OLIVO_GRANDE, r: 1.0 }],
      note: 'Fondo de 6,00 m desde la fachada, decidido (propiedad, 11/11/2026; antes 5,00 y 3,40 m): el porche sigue cubriendo los primeros 3,40 m y el resto queda al sol. El olivo pequeño (a 4,50 m de la fachada) se ha quitado; el grande (a 3,30 m de la fachada nueva) queda dentro con un alcorque permeable de Ø 2,00 m alrededor del tronco; al hormigonar, no cortar raíces gruesas y no subir el nivel del terreno sobre ellas. Solera a lo largo de todo el frontal A, de punta a punta de la casa, con el porche delante de la cristalera (indicaciones de la propiedad: «en la parte de la cristalera pon la solera y un porche» y «la solera de punta a punta de la casa y elimina la solera de la parte de la puerta de entrada»). Cemento claro mate, mismo nivel que el tramo lateral, con el que se une en la esquina del algarrobo. Juntas cada ≈3,3 m; pendiente del 1,5–2 % hacia fuera y canaleta en el borde (propuesta de evacuación, pendiente de desarrollo técnico).',
    },
  ],
  // cuarto técnico: 2,66 × 5,43 m por dentro del bloque (propiedad, 19/11/2026), el ancho de la casa, con acceso solo por el exterior
  // cadena de lluvia de tejas (referencia de la propiedad, 21/10/2026): en el frontal B, encima del aljibe de pluviales
  rainChains: [
    {
      id: 'cadena-tejas', label: 'Cadena de lluvia de tejas', face: { axis: 'y', at: W, outward: 1 }, at: r2(CT_X0 + 0.2), top: r2(PB_EL + ALTELL - 0.05),
      tile: 0.42, pitch: 0.3, tilt: 0.5, basin: 0.5, status: 'propuesto',
      pipeTo: { at: [-0.55, 0.85], label: 'tubo enterrado al aljibe (registro)' },
      note: 'Propuesta de la propiedad (foto de referencia, 21–22/10/2026): bajante decorativa de tejas árabes empotradas en la fachada en zigzag; el agua sale por una gárgola y cae de teja en teja hasta una arqueta con rejilla al pie. Va en la esquina izquierda del frontal B (fachada de la entrada), en el cuarto técnico: recoge la terraza del altell (≈13 m²) por una gárgola a ras de su suelo (≈3,1 m), con ≈9 tejas, como en la referencia. Desde la arqueta, tubo enterrado con pendiente (≥1–2 %) por debajo de la solera del cuarto técnico hasta el registro del aljibe de pluviales (fosa recuperada bajo el baño); el depósito de 12.000 l de agua potable no recibe pluviales. Para recoger también la cubierta de la casa haría falta otra salida (gárgola a la terraza o bajante): pendiente de decidir. En la arqueta, filtro de hojas y arenero; rebosadero en el aljibe. Tejas recibidas con mortero en rozas del muro; caudal y anclajes sin comprobar.',
    },
  ],
  annexes: [
    {
      id: 'cuarto-tecnico', label: 'Cuarto técnico y lavadero', rect: [CT_X0, 0, 0, W], height: r2(PB_EL + ALTELL - 0.05), wall: 0.3,
      // puerta en el lateral exterior (propiedad, 22/10/2026); la propiedad (18/12) la pasa a la izquierda del alzado
      // lateral izquierdo, es decir, junto a la esquina del frontal A; medida en obra (21/12): 0,90 m de ancho, a 0,52 m del muro
      // del frontal A y con el umbral 0,40 m por encima del terreno
      door: { side: 'x0', at: CT_PUERTA_Y, width: 0.9, height: 2.1, sill: CT_PUERTA_UMBRAL }, status: 'confirmado',
      terrace: { parapet: 1.0, label: 'Terraza del altell', status: 'propuesto' },
      hatches: [{
        id: 'registro-fosa-pluviales', label: 'Registro del aljibe de pluviales (fosa recuperada)', c: [-0.55, 0.85], size: 0.6, status: 'propuesto',
        note: 'Propuesta (propiedad, 14/10/2026): recuperar la fosa séptica que hay bajo el baño actual como aljibe de agua de lluvia para riego y jardín, con el acceso fuera de la vivienda, en el cuarto técnico: tapa de registro estanca de ≈60 × 60 cm junto al lateral de la casa, con la bomba sumergible, el filtro y la salida al riego por goteo en el propio cuarto. Posición, medidas, capacidad y estado de la fosa SIN COMPROBAR: hay que localizarla, vaciarla con gestor autorizado, limpiarla, desinfectarla y probar la estanqueidad; anular la entrada de aguas negras; prever filtro en la bajante, rebosadero al terreno y rejilla antimosquitos. El suelo de la casa sobre la fosa necesita losa calculada por el técnico. Agua no potable.',
      }, {
        id: 'desague-fosa', label: 'Desagüe de la fosa (medido en obra)', short: 'desagüe fosa', c: CT_DESAGUE, size: 0.11, round: true, status: 'confirmado',
        note: 'Medido por la propiedad (21/12/2026): el desagüe de la fosa está a 1,12 m de la puerta del cuarto técnico. Se dibuja hacia dentro desde la cara del bloque del lateral, alineado con el centro de la puerta (dirección supuesta: confirmar). Diámetro dibujado de 110 mm, sin medir. Sirve para situar la fosa recuperada como aljibe: el registro de pluviales (propuesto) está dibujado a ≈1 m de aquí, junto al lateral de la casa, y sigue SIN COMPROBAR.',
      }],
      note: 'Medidas de la propiedad (19/11/2026): 2,66 × 5,43 m por dentro del bloque de 20 y ≈2,46 × 5,23 m libres quitando ≈10 cm por muro de acabado; mismo ancho que la casa (5,83 m por fuera) y 2,86 m de fondo desde la fachada lateral (antes 2,50 × 5,22 m); con la cubierta 5 cm por debajo del suelo del altell para que la terraza quede enrasada con él (con el interior elevado 0,36 m, ≈3,11 m de alto), con acceso por el exterior. Colocado en el lateral izquierdo (el derecho lo ocupan el algarrobo y el comedor): posición a confirmar. Interior ≈2,46 × 5,23 m libres para lavadora, termo o aerotermia, cuadro eléctrico y almacén. Puerta exterior de 0,90 m en el lateral exterior, a 0,85 m de la esquina del lado de la entrada (propiedad, 22/10/2026), abriendo hacia fuera; antes estaba en la cara de la entrada. Deja libre la pared corta del frontal B para las bicis y la esquina para la cadena de lluvia.',
    },
  ],
  // jardín seco delante de la fachada de la entrada, hasta los primeros olivos (propiedad; referencia «11 plantes qui
  // prospèrent en sol sec sans arrosage»), con paseos de losas de cemento hasta las dos puertas del frontal B
  garden: {
    id: 'jardin-seco', label: 'Jardín seco de la entrada', rect: [-0.5, r2(W + 0.5), 16.8, 11.5], status: 'propuesto',
    clearings: [SOL_INV],
    paths: [
      { id: 'paseo-entrada', label: 'Paseo de losas a la puerta de entrada', x: r2(X_PUERTA + 0.6), width: 1.1, y0: r2(SOL_INV[3] + 0.05), y1: 11.5, slab: 0.45, gap: 0.12 },
      { id: 'paseo-bano', label: 'Paseo de losas a la puerta del baño', x: r2(DUCHA_PUERTA_X0 + 0.35), width: 0.7, y0: r2(W + 0.08), y1: 11.5, slab: 0.4, gap: 0.14 },
    ],
    species: [
      { id: 'lavanda', label: 'Lavanda', h: 0.55, d: 0.75, band: 0.1, color: '#8a74c4' },
      { id: 'stipa', label: 'Stipa tenuissima', h: 0.55, d: 0.55, band: 0.35, color: '#d9c58f' },
      { id: 'agapanto', label: 'Agapanto', h: 0.8, d: 0.6, band: 0.5, color: '#5f7fd8' },
      { id: 'gaura', label: 'Gaura lindheimeri', h: 0.9, d: 0.7, band: 0.65, color: '#f1ece6' },
      { id: 'perovskia', label: 'Perovskia', h: 1.0, d: 0.8, band: 0.8, color: '#9aa6d6' },
      { id: 'verbena', label: 'Verbena de Buenos Aires', h: 1.3, d: 0.5, band: 0.95, color: '#8b4fb8' },
    ],
    note: 'Jardín seco mediterráneo (xerojardinería) que no necesita riego una vez arraigado: lavanda y Stipa tenuissima junto a la fachada y los caminos, agapanto y gaura en medio y perovskia y verbena de Buenos Aires al fondo, hacia los olivos, en grupos que se repiten. Acolchado de grava sobre tierra drenante. Dos paseos de losas de cemento con juntas de grava: uno a la puerta de entrada (losas de 1,10 × 0,45 m) y otro a la puerta de vidrio del baño (0,70 × 0,40 m), para salir de la ducha al jardín. Distribución orientativa: la plantación concreta la decide quien la ejecute.',
  },
  porches: [
    {
      id: 'porche-cristalera', label: 'Porche de la cristalera', rect: [PORCHE_X0, r2(-PORCHE_FONDO + 0.2), L, 0], wallSide: 'y1', hWall: r2(PB_EL + H_VENTANAL + 0.3), hFront: r2(PB_EL + H_VENTANAL + 0.05),
      posts: [0.4, 3.5, 6.6, 9.85, 13.1, 16.1].map((x) => [x, r2(-PORCHE_FONDO + 0.4)] as Vec2), postSize: 0.4, status: 'confirmado',
      note: 'Porche mediterráneo a lo largo de toda la solera del frontal A, desde el ventanal hasta el dormitorio (indicaciones de la propiedad: porche en la cristalera y «el porche lo haremos de toda la solera, hasta la habitación»): pilares de obra encalados de 40 × 40 cm, viga de madera en el frente y durmiente en la fachada por encima del dintel del ventanal (2,50 m sobre el suelo interior, 2,86 m sobre el terreno), viguetas cada ≈0,6 m y cubierta de cañizo. Medidas, sección de las vigas y anclaje a la fachada propuestos: pendientes de cálculo. Con el norte del Catastro (≈20° desde el frontal A), la cristalera mira al nor-noreste: le da el sol de primera hora en verano y casi nada el resto del día, así que el porche sirve sobre todo de estancia exterior a la sombra en las tardes; la entrada (frontal B) mira al sur-suroeste.',
    },
  ],
  furniture: [
    // decoración de la entrada (propuesta, como en la referencia de calidad): no es una decisión del proyecto
    ...[r2(X_PUERTA - 0.5), r2(X_PUERTA + 1.2 + 0.5)].map((x, i) => f({ id: `maceta-entrada-${i + 1}`, onlyIf: { plantaAlta: ['altell', 'completa', 'pasarela', 'central'] }, type: 'maceta', label: 'Tinaja de barro con olivo (decoración propuesta)', roomId: 'exterior', x, y: r2(W + 0.45), w: 0.62, d: 0.62, h: 1.55, rot: 0, status: 'propuesto', note: 'Decoración propuesta junto a la puerta de entrada; se puede quitar.' })),
    ...[r2(X_PUERTA - 0.3), r2(X_PUERTA + 1.2 + 0.3)].map((x, i) => f({ id: `aplique-entrada-${i + 1}`, onlyIf: { plantaAlta: ['altell', 'completa', 'pasarela', 'central'] }, type: 'aplique', label: 'Aplique exterior (propuesta)', roomId: 'exterior', x, y: r2(W + 0.07), w: 0.14, d: 0.14, h: 2.25, rot: 0, status: 'propuesto', note: 'Luz cálida a ambos lados de la entrada (propuesta; ubicación y modelo por decidir).' })),
    // con el acceso a 8 m del plano R11, las tinajas y los apliques acompañan a esa puerta (de 8,30 a 9,55 m)
    ...[r2(CR_PUERTA_X - 1.1), r2(CR_PUERTA_X + CR_PUERTA_ANCHO + 1.1)].map((x, i) => f({ id: `cr-maceta-entrada-${i + 1}`, onlyIf: { plantaAlta: 'caracol' }, type: 'maceta', label: 'Tinaja de barro con olivo (decoración propuesta)', roomId: 'exterior', x, y: r2(W + 0.45), w: 0.62, d: 0.62, h: 1.55, rot: 0, status: 'propuesto', note: 'Decoración propuesta junto a la puerta de entrada a 8 m (plano R11); se puede quitar.' })),
    ...[r2(CR_PUERTA_X - 0.3), r2(CR_PUERTA_X + CR_PUERTA_ANCHO + 0.3)].map((x, i) => f({ id: `cr-aplique-entrada-${i + 1}`, onlyIf: { plantaAlta: 'caracol' }, type: 'aplique', label: 'Aplique exterior (propuesta)', roomId: 'exterior', x, y: r2(W + 0.07), w: 0.14, d: 0.14, h: 2.25, rot: 0, status: 'propuesto', note: 'Luz cálida a ambos lados de la entrada a 8 m (propuesta; ubicación y modelo por decidir).' })),
    // mesa de trabajo del cuarto técnico (propiedad, 18/12): HBM Premium de 8 piezas, negro mate; 227,6 × 45,8 × 193,9 cm
    // según las fichas de distribuidores; contra el lateral exterior, en el rincón del frontal B, lejos de la puerta
    f({
      id: 'mesa-trabajo-cuarto', type: 'banco-trabajo', label: 'Mesa de trabajo HBM Premium, 8 piezas (cuarto técnico)', roomId: 'exterior',
      x: r2(CT_X0 + 0.3 + 0.229), y: r2(W - 0.3 - 0.05 - 1.138), w: 2.28, d: 0.46, h: 1.94, rot: 90, status: 'propuesto', color: '#1d1d1b',
      note: 'Elegida por la propiedad (18/12): sistema de taller HBM Premium de 8 piezas en negro mate (hbm-machines.com). Medidas generales según las fichas de distribuidores (no se pudo abrir la página del fabricante): 227,6 cm de ancho × 45,8 cm de fondo × 193,9 cm de alto; banco de trabajo de ≈87 cm de alto; armarios bajos de puertas y de cajones y paneles perforados encima. Comprobar las medidas en la ficha antes de comprar. Contra el lateral exterior del cuarto, en el rincón del frontal B, con 5 cm de holgura a la esquina: deja ≈1,80 m de paso libre y no choca con la puerta, que está en el otro extremo del lateral. Sin precio ni compra registrados.',
    }),
    // sin banco de obra en la fachada de la entrada (propiedad, 22/12/2026)
    // propuesta de mobiliario (02/11/2026): rincón de estar en el porche, delante del muro ciego del baño y la escalera
    f({ id: 'sofa-porche', type: 'sofa', label: 'Sofá de obra con colchonetas de exterior (propuesta)', roomId: 'exterior', x: 5.6, y: -0.48, w: 2.6, d: 0.8, h: 0.75, rot: 180, status: 'propuesto', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover. Banco-sofá de obra encalado contra la fachada, a la sombra del porche.' }),
    f({ id: 'mesa-baja-porche', type: 'mesa-centro', label: 'Mesa baja de exterior (propuesta)', roomId: 'exterior', x: 5.6, y: -1.5, w: 1.0, d: 0.6, h: 0.4, rot: 0, status: 'propuesto', color: '#8d5c3c', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover.' }),
    ...[4.75, 6.45].map((x, i) => f({ id: `butaca-porche-${i + 1}`, type: 'butaca', label: 'Butaca de exterior (propuesta)', roomId: 'exterior', x, y: -2.25, w: 0.72, d: 0.72, h: 0.75, rot: 0, status: 'propuesto', note: 'Propuesta de mobiliario (02/11/2026): pieza orientativa, se puede quitar o mover.' })),
    f({ id: 'mesa-exterior', type: 'mesa-exterior', label: 'Mesa redonda Ø 1,80', roomId: 'exterior', x: MESA_EXT[0], y: MESA_EXT[1], w: 1.8, d: 1.8, h: 0.75, rot: 0, status: 'propuesto', note: 'Mesa circular de tablero mineral claro grueso (≈10 cm) sobre pie central cilíndrico (referencia 11). Ocho plazas; diámetro orientativo.' }),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      return f({ id: `silla-exterior-${i + 1}`, type: 'silla-exterior', label: 'Silla plegable de bistró', roomId: 'exterior', x: r2(MESA_EXT[0] + Math.cos(a) * 1.18), y: r2(MESA_EXT[1] + Math.sin(a) * 1.18), w: 0.44, d: 0.48, h: 0.82, rot: r2((Math.atan2(Math.cos(a), Math.sin(a)) * 180) / Math.PI + 180), status: 'propuesto' });
    }),
  ],
  lights: [],
  domeLamp: {
    c: MESA_EXT, bottom: 1.95, diameter: 0.6, treeAnchor: { c: [r2(MESA_EXT[0] - 0.2), r2(MESA_EXT[1] + 1.0)], h: 3.4 },
    post: [r2(MESA_EXT[0] + 1.75), r2(MESA_EXT[1] - 0.35)], status: 'propuesto',
    note: 'Cúpula grande de metal oscuro centrada sobre la mesa, luz cálida regulable (referencia 11). Suspensión desde una rama del algarrobo o desde un pie independiente: el anclaje está SIN RESOLVER (resistencia de la rama, crecimiento, viento y alimentación eléctrica exterior por comprobar).',
  },
  // depósito de agua potable (presupuesto Hidroserver PN20260783, 13/10/2026): ubicación propuesta, a confirmar
  tanks: [
    {
      id: 'deposito-agua-potable', label: 'Depósito enterrado de agua potable', c: [-6.0, r2(W / 2)], axis: 'y',
      diameter: 2.45, length: 2.94, capacity: 12000, manhole: 0.6, cover: 0.5, status: 'propuesto',
      note: 'Depósito horizontal para enterrar DE12000 de Hidroserver (presupuesto PN20260783): 12.000 l, Ø 2,45 m × 2,94 m, poliéster reforzado con fibra de vidrio y resina alimentaria, boca de hombre superior de 600 mm con «T» de venteo. Ubicación propuesta junto al cuarto técnico (lado izquierdo), a ≈2,3 m de su cimentación (fuera de las cotas y con sitio para la excavación), para llevar la tubería a la bomba y al termo; a confirmar sobre el terreno según el pozo, el acceso del camión y la grúa (la descarga es a pie de transporte; la entrada de la finca mide 4,70 m de ancho, suficiente para un camión con el depósito de 2,45 m) y las instrucciones de enterrado del fabricante. Tierra encima ≈0,50 m propuesta.',
    },
  ],
  drains: [
    { id: 'rigola-frontal-a', a: [0.3, r2(-SOL_TRASERA + 0.15)], b: [r2(L + SOL_LATERAL - 0.15), r2(-SOL_TRASERA + 0.15)], status: 'propuesto', note: 'Canaleta lineal en el borde exterior del tramo del frontal A; pendiente del 1,5–2 % desde la fachada.' },
    { id: 'rigola-lateral', a: [r2(L + SOL_LATERAL - 0.15), r2(-SOL_TRASERA + 0.3)], b: [r2(L + SOL_LATERAL - 0.15), r2(W - 0.15)], status: 'propuesto', note: 'Canaleta en el borde exterior del tramo lateral, hacia el terreno (lejos del alcorque).' },
  ],
};

// ---------- lámparas colgantes interiores (alternativas A y B; ubicación sin elegir) ----------
const ISLA_Y = r2(YB - 0.6 - 1.0 - 0.475);
const MESA_Y = r2(YB - 0.85 - 0.8);
const pendants: PendantGroup[] = [
  { id: 'lamparas-isla', location: 'isla', label: 'Sobre la isla', points: [[cx(8.3), ISLA_Y], [cx(8.8), ISLA_Y], [cx(9.3), ISLA_Y]], bottom: 1.65, status: 'propuesto', note: 'Tres piezas a 0,50 m sobre la isla de 1,60 m; parte baja a ≈0,75 m de la encimera.' },
  { id: 'lamparas-salon', location: 'salon', label: 'Sobre la mesa', points: [[rx(12.45), MESA_Y], [rx(12.85), MESA_Y], [rx(13.25), MESA_Y]], bottom: 2.0, status: 'propuesto', note: 'Tres piezas sobre la mesa de 110 × 80 cm. Con mesa baja se cuelgan a 2,00 m para no estorbar al pasar.' },
];

// ---------- vistas preparadas ----------
const view = (v: CameraPreset): CameraPreset => ({ fixed: true, ...v });
const views: CameraPreset[] = [
  view({ id: 'v01-exterior', label: '1 · Exterior a tres cuartos', group: 'exterior', position: [29, 17.5, 8], target: [10.5, 3, 1.6], fov: 36 }),
  view({ id: 'v02-fachada-delantera', label: '2 · Fachada delantera (frontal B)', group: 'exterior', position: [8.6, 21, 2.0], target: [8.6, 5.2, 2.6], fov: 40 }),
  view({ id: 'v02b-fachada-a', label: '2b · Fachada A y ventanal', group: 'exterior', position: [11.2, -14, 2.0], target: [11, 0, 2.6], fov: 42 }),
  view({ id: 'n01-noche-exterior', label: 'Noche · la casa y el olivar iluminados', group: 'exterior', position: [24.5, -15.5, 4.2], target: [8.5, 2.0, 1.6], fov: 52, ambience: 'noche' }),
  view({ id: 'n02-noche-porche', label: 'Noche · porche y cristalera', group: 'exterior', position: [13.6, -7.4, 1.7], target: [7.0, -0.6, 2.0], fov: 62, fixed: true, ambience: 'noche' }),
  view({ id: 'n03-noche-entrada', label: 'Noche · entrada, camino y cadena de lluvia', group: 'exterior', position: [9.5, 16.0, 1.7], target: [4.0, 5.0, 1.6], fov: 58, fixed: true, ambience: 'noche' }),
  view({ id: 'n04-noche-salon', label: 'Noche · salón y comedor con el LED de las vigas', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [15.4, 0.9, 1.6], target: [9.5, 3.0, 2.6], fov: 70, ambience: 'noche' }),
  view({ id: 'v03b-cadena-lluvia', label: '3b · Cadena de lluvia de tejas (frontal B)', group: 'exterior', position: [0.4, 8.6, 1.5], target: [-2.2, 5.2, 1.7], fov: 55 }),
  view({ id: 'n03-noche-entrada', label: 'Noche · fachada de la entrada y focos de suelo', group: 'exterior', position: [3.2, 15.4, 1.7], target: [9.0, 5.8, 2.2], fov: 62, ambience: 'noche' }),
  view({ id: 'n04-noche-entrada-escorzo', label: 'Noche · entrada en escorzo con los focos', group: 'exterior', position: [15.2, 12.6, 1.6], target: [5.0, 5.9, 1.8], fov: 56, ambience: 'noche' }),
  view({ id: 'v03-entrada', label: '3 · Entrada y puerta de madera', group: 'exterior', position: [12.9, 8.9, 1.6], target: [10.4, 5.2, 1.6], fov: 40 }),
  view({ id: 'v04b-porche-estar', label: '4b · Porche: rincón de estar (propuesta de mobiliario)', group: 'exterior', fixed: true, position: [1.2, -6.0, 1.9], target: [5.6, -0.9, 0.7], fov: 58 }),
  view({ id: 'v04-solera', label: '4 · Solera completa en L', group: 'exterior', position: [-3.8, -10.5, 4.4], target: [11, -0.8, 0], fov: 46 }),
  view({ id: 'v05-algarrobo', label: '5 · Mesa y lámpara bajo el algarrobo', group: 'exterior', position: [14.6, -8.2, 1.6], target: [MESA_EXT[0] + 0.3, MESA_EXT[1] + 1.0, 1.5], fov: 56 }),
  view({ id: 'v06-desde-comedor', label: '6 · La casa desde el comedor exterior', group: 'exterior', position: [21.4, -5.4, 1.6], target: [10, -0.6, 2.2], fov: 56 }),
  view({ id: 'v06b-deposito', label: '6b · Cuarto técnico y depósito de agua', group: 'exterior', position: [-12.8, 10.2, 6.2], target: [-4.4, 2.0, 0.4], fov: 52 }),
  view({ id: 'v00-interior-cenital', label: 'Interior · vista cenital 3D', group: 'interior', topDown: true, position: [8.2, r2(W / 2 + 3.1), 19.5], target: [8.2, r2(W / 2), 0], fov: 44 }),
  view({ id: 'v07-salon-ventanal', label: '7 · Salón: sofá de obra y ventanal', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [12.3, 1.2, 1.6], target: [15.4, 3.9, 0.7], fov: 66 }),
  view({ id: 'v07b-fuego', label: '7b · Rincón de la cristalera (estufa, chimenea o comedor)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [12.7, 2.15, 1.6], target: [16.0, 1.15, 1.25], fov: 62 }),
  view({ id: 'v08-ventanal-cocina', label: '8 · Del ventanal hacia cocina e isla', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [12.4, 0.8, 1.6], target: [9.2, 3.6, 1.0], fov: 60 }),
  view({ id: 'v09-cocina-taburetes', label: '9 · Cocina desde el lado de los taburetes', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [10.3, 0.7, 1.6], target: [8.9, 3.2, 0.75], fov: 56 }),
  view({ id: 'v10-cocina-encimera', label: '10 · Isla desde la cocina', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [10.35, 3.75, 1.6], target: [8.7, 1.4, 0.7], fov: 58 }),
  view({ id: 'v10b-cocina-escalera', label: '10b · Cocina bajo la escalera', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [10.2, 3.5, 1.6], target: [7.2, 3.6, 0.8], fov: 64 }),
  view({ id: 'v10c-comedor', label: '10c · Mesa de comedor para 4', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [13.9, 1.0, 1.6], target: [11.1, 1.9, 0.75], fov: 60 }),
  view({ id: 'v11-dormitorio', label: '11 · Dormitorio', group: 'interior', eyeLevel: true, roomId: 'dormitorio', elevation: PB_EL, position: [3.45, 0.7, 1.6], target: [1.8, 3.9, 0.9], fov: 60 }),
  view({ id: 'v12-bano-entrada', label: '12 · Baño desde la entrada', group: 'interior', eyeLevel: true, roomId: 'bano', elevation: PB_EL, position: [5.5, 2.05, 1.6], target: [4.7, 4.6, 1.05], fov: 72 }),
  view({ id: 'v12b-bano-ducha', label: '12b · Baño desde la ducha (duchas enfrentadas)', group: 'interior', eyeLevel: true, roomId: 'bano', elevation: PB_EL, position: [5.05, 4.25, 1.6], target: [5.05, 1.6, 1.2], fov: 66 }),
  view({ id: 'v12d-puerta-ducha', label: '12d · Puerta de vidrio desde la ducha', group: 'interior', eyeLevel: true, roomId: 'bano', elevation: PB_EL, position: [5.2, 3.55, 1.6], target: [5.75, 5.0, 1.05], fov: 78 }),
  view({ id: 'v12c-celosia', label: '12c · Detalle de la celosía', group: 'interior', eyeLevel: true, roomId: 'bano', elevation: PB_EL, position: [4.75, 2.3, 1.6], target: [4.25, 3.6, 1.15], fov: 52 }),
  view({ id: 'v13-altell', label: '13 · Altell, vigas cemento y volta terracota', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [4.9, 2.46, 1.6], target: [12, 2.46, 1.6], fov: 64 }),
  view({ id: 'v13c-altell-escritorio', label: '13c · Altell: bañera, escritorio y burra (propuesta de mobiliario)', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [5.4, 4.1, 1.6], target: [3.0, 0.7, 0.8], fov: 74 }),
  view({ id: 'v13b-volta', label: '13b · Vigas y volta desde la zona de día', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [12.5, 2.25, 1.6], target: [8.4, 2.46, 4.4], fov: 64 }),
  view({ id: 'v14-sin-cubierta', label: '14 · Vista sin cubierta', group: 'exterior', hideRoof: true, position: [9.2, 12, 25], target: [9.2, 3.2, 0], fov: 40 }),
  view({ id: 'v18-terraza-altell', label: '18 · Terraza del altell sobre el cuarto técnico', group: 'exterior', position: [-5.6, -2.6, 8.2], target: [-0.6, 2.6, 3.2], fov: 52 }),
  view({ id: 'v17-cuarto-tecnico', label: '17 · Cuarto técnico y terraza del altell', group: 'exterior', position: [-8.2, 8.6, 1.7], target: [-2.4, 3.0, 1.7], fov: 50 }),
  view({ id: 'v16-porche', label: '16 · Porche y solera de la cristalera', group: 'exterior', position: [4.4, -7.2, 1.6], target: [12.5, -1.0, 2.0], fov: 58 }),
  view({ id: 'v15-corte', label: '15 · Corte longitudinal', group: 'exterior', position: [8.9, -22, 3.4], target: [8.9, 2.46, 3.1], fov: 34, section: true }),
  ...VISTAS_DRON.map(view),
];

// ---------- referencias de diseño (fotos adjuntadas por la propiedad; los enlaces solo indican la procedencia) ----------
const REF_META: Record<string, [string | undefined, string[]]> = {
  'ref-cocina': ['01', ['v09-cocina-taburetes', 'v10-cocina-encimera', 'v10b-cocina-escalera']], 'ref-puerta': ['02', ['v03-entrada', 'v02-fachada-delantera']], 'ref-salon': ['03', ['v07-salon-ventanal']],
  'ref-bano': ['04', ['v12-bano-entrada', 'v12b-bano-ducha']], 'ref-isla-estructura': ['05', ['v09-cocina-taburetes']], 'ref-isla-acabado': ['06', ['v10-cocina-encimera']],
  'ref-celosia-a': ['07', ['v12c-celosia']], 'ref-celosia-b': ['08', ['v12c-celosia']], 'ref-lamparas-a': ['09', ['v09-cocina-taburetes']], 'ref-lamparas-b': ['10', ['v08-ventanal-cocina']],
  'ref-color-techo': [undefined, ['v13b-volta']], 'ref-comedor-exterior': ['11', ['v05-algarrobo', 'v04-solera']],
};
/** referencias: las imágenes las aportó la propiedad (ZIP); los enlaces de Pinterest no se pueden abrir desde aquí */
const ref = (id: string, space: string, url: string, use: string, consulted = true): DesignReference => ({ id, space, url, use, consulted, refNo: REF_META[id]?.[0], views: REF_META[id]?.[1] });
const references: DesignReference[] = [
  ref('ref-cocina', 'Cocina', 'https://pin.it/wgLbpxrAO', 'Frentes lisos de madera clara con veta y nudos, encimera y salpicadero minerales claros, balda corrida de madera, grifo negro mate, muebles dentro de una envolvente mineral.'),
  ref('ref-puerta', 'Puerta y fachada', 'https://pin.it/1XBtdMDQr', 'Volúmenes blancos mates, puerta de tablones verticales de madera natural en hueco profundo; volumen saliente de entrada como variante.'),
  ref('ref-salon', 'Salón', 'https://pin.it/6qqQwbqFc', 'Sofá de obra en L con colchonetas y cojines crudos, mesa de madera, alfombra de fibra, paredes arena muy clara. Su techo no se copia.'),
  ref('ref-bano', 'Baño', 'https://pin.it/6CBWKrJoy', 'Lavabo de obra claro con cajones de madera y hueco inferior, espejo grande, franja de piezas terracota verticales, grifería de latón. Un solo lavabo por el espacio.'),
  ref('ref-isla-estructura', 'Isla (estructura)', 'https://pin.it/1w3VfOFCm', 'Isla de obra con apoyos macizos, hueco para taburetes y estantes abiertos laterales; ≈1,60 m de largo y 0,90 m de alto.'),
  ref('ref-isla-acabado', 'Isla (acabado)', 'https://pin.it/1336RMdx5', 'Piezas estrechas verticales de terracota con juntas claras, encimera clara y cantos suavizados.'),
  ref('ref-celosia-a', 'Ducha · celosía A', 'https://pin.it/1gksDy9jg', 'Celosía cerámica terracota de patrón fino y geométrico dentro de un paño claro.'),
  ref('ref-celosia-b', 'Ducha · celosía B', 'https://pin.it/lgNFCU41S', 'Celosía terracota de huecos cuadrados con piezas de más presencia.'),
  ref('ref-lamparas-a', 'Lámparas A', 'https://pin.it/2erJw1OyI', 'Colgantes cerámicos de siluetas variadas en tonos de barro.'),
  ref('ref-lamparas-b', 'Lámparas B', 'https://pin.it/6rVBGp24T', 'Colgantes de terracota clara, formas variadas y composición ligera.'),
  ref('ref-color-techo', 'Color de vigas y volta', 'https://pin.it/2w7oHIAJn', 'Sustituida por la decisión confirmada: vigas vistas color cemento y volta catalana terracota entre vigas.', false),
  ref('ref-comedor-exterior', 'Comedor exterior', 'https://pin.it/6BEmckzBK', 'Mesa circular grande de tablero mineral grueso y pie central, sillas ligeras oscuras con detalles de madera, solera clara.'),
];

// ---------------------------------------------------------------- planta alta completa (propuesta, 08/12/2026)
/**
 * La propiedad se plantea una planta alta completa, del mismo largo y ancho que la baja, en lugar del altell con la zona de
 * día a doble altura. Propuesta: forjado en toda la casa salvo el hueco de la escalera; la suite del altell se queda en su
 * sitio (sin la bañera); distribuidor junto a la escalera y pasillo a lo largo del frontal A; baño compartido y dos
 * dormitorios hacia el frontal B. Medidas propuestas, sin cálculo de estructura.
 */
const ALT_TAB = { levelId: 'altell', thickness: TP, height: 2.39, kind: 'tabique' as const, status: 'propuesto' as const, sourceId: S.prop };
const X_SUITE = 5.0;
const Y_PAS_ALTO = r2(ESC[1] + TP / 2);
const X_BANO_ALTO = 9.6;
const X_DORM_ALTO = 12.85;
const PLANTA_COMPLETA: NonNullable<ProjectData['plantaCompleta']> = {
  note: 'Propuesta (08/12/2026): planta alta completa en lugar del altell. Arriba, suite actual (sin bañera), distribuidor junto a la escalera, pasillo junto al frontal A, baño compartido con bañera y dos dormitorios hacia el frontal B. Abajo la zona de día deja de ser de doble altura (techo a 2,50 m). Sin cálculo de estructura.',
  quitar: ['doble-altura'],
  walls: [
    { ...ALT_TAB, id: 'tab-alta-suite', a: [X_SUITE, y0], b: [X_SUITE, y1] },
    { ...ALT_TAB, id: 'tab-alta-pasillo', a: [ESC[2], Y_PAS_ALTO], b: [x1, Y_PAS_ALTO] },
    { ...ALT_TAB, id: 'tab-alta-escalera', a: [r2(ESC[2] + TP / 2), r2(Y_PAS_ALTO + TP / 2)], b: [r2(ESC[2] + TP / 2), y1] },
    { ...ALT_TAB, id: 'tab-alta-bano', a: [X_BANO_ALTO, r2(Y_PAS_ALTO + TP / 2)], b: [X_BANO_ALTO, y1] },
    { ...ALT_TAB, id: 'tab-alta-dorm', a: [X_DORM_ALTO, r2(Y_PAS_ALTO + TP / 2)], b: [X_DORM_ALTO, y1] },
  ],
  openings: [
    { id: 'pa-puerta-suite', label: 'Puerta de la suite (planta alta)', wallId: 'tab-alta-suite', kind: 'puerta', offset: 0.9, width: 0.8, sill: 0, height: 2.1, system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-puerta-bano', label: 'Puerta del baño (planta alta)', wallId: 'tab-alta-pasillo', kind: 'puerta', offset: 0.35, width: 0.8, sill: 0, height: 2.1, system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-puerta-dorm-2', label: 'Puerta del dormitorio 2', wallId: 'tab-alta-pasillo', kind: 'puerta', offset: 2.65, width: 0.8, sill: 0, height: 2.1, system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-puerta-dorm-3', label: 'Puerta del dormitorio 3', wallId: 'tab-alta-pasillo', kind: 'puerta', offset: 6.3, width: 0.8, sill: 0, height: 2.1, system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-dorm-2', label: 'Ventana del dormitorio 2 (frontal B)', wallId: 'muro-B', kind: 'ventana', offset: onAB(10.5), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-dorm-3', label: 'Ventana del dormitorio 3 (frontal B)', wallId: 'muro-B', kind: 'ventana', offset: onAB(13.9), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-bano', label: 'Ventana del baño (planta alta)', wallId: 'muro-B', kind: 'ventana', offset: onAB(7.6), width: 0.8, sill: r2(ALTELL + 1.4), height: 0.7, glazed: 'mate', system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-suite', label: 'Ventana de la suite (frontal B)', wallId: 'muro-B', kind: 'ventana', offset: onAB(0.9), width: 1.0, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-dorm-3-lateral', label: 'Ventana del dormitorio 3 (lateral del algarrobo)', wallId: 'muro-derecho', kind: 'ventana', offset: 2.6, width: 1.2, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-pasillo-fondo', label: 'Ventana al fondo del pasillo alto (lateral del algarrobo)', wallId: 'muro-derecho', kind: 'ventana', offset: 0.25, width: 0.7, sill: r2(ALTELL + 0.6), height: 1.4, system: { type: 'abatible', leaves: 1, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-pasillo-1', label: 'Ventana del pasillo alto (frontal A)', wallId: 'muro-A', kind: 'ventana', offset: onAB(9.0), width: 1.2, sill: r2(ALTELL + 0.6), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
    { id: 'pa-ventana-pasillo-2', label: 'Ventana del pasillo alto (frontal A)', wallId: 'muro-A', kind: 'ventana', offset: onAB(12.6), width: 1.2, sill: r2(ALTELL + 0.6), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' }, status: 'propuesto', sourceId: S.prop },
  ],
  rooms: [
    room('altell', 'altell', 'Suite (planta alta)', rect(x0, y0, X_SUITE - TP / 2, y1), 'propuesto', S.prop, 'Suite de la planta alta: la del altell actual, con cama, escritorio y burra, y salida a la terraza del cuarto técnico.'),
    room('distribuidor-alto', 'altell', 'Distribuidor y pasillo', [[r2(X_SUITE + TP / 2), y0], [x1, y0], [x1, r2(Y_PAS_ALTO - TP / 2)], [ESC[0], r2(Y_PAS_ALTO - TP / 2)], [ESC[0], y1], [r2(X_SUITE + TP / 2), y1]], 'propuesto', S.prop, 'Llegada de la escalera y pasillo de ≈0,95 m a lo largo del frontal A.'),
    room('bano-alto', 'altell', 'Baño (planta alta)', rect(r2(ESC[2] + TP), r2(Y_PAS_ALTO + TP / 2), r2(X_BANO_ALTO - TP / 2), y1), 'propuesto', S.prop, 'Baño compartido con la bañera exenta, lavabo e inodoro.'),
    room('dorm-2', 'altell', 'Dormitorio 2', rect(r2(X_BANO_ALTO + TP / 2), r2(Y_PAS_ALTO + TP / 2), r2(X_DORM_ALTO - TP / 2), y1), 'propuesto', S.prop, 'Dormitorio doble hacia el frontal B (sol de tarde y de invierno).'),
    room('dorm-3', 'altell', 'Dormitorio 3', rect(r2(X_DORM_ALTO + TP / 2), r2(Y_PAS_ALTO + TP / 2), x1, y1), 'propuesto', S.prop, 'Dormitorio doble o estudio hacia el frontal B.'),
  ],
  slabs: [
    { id: 'forjado-altell', levelId: 'altell', thickness: SLAB, status: 'propuesto', sourceId: S.prop, polygon: [[x0, y0], [x1, y0], [x1, y1], [ESC[2], y1], [ESC[2], ESC[1]], [ESC[0], ESC[1]], [ESC[0], y1], [x0, y1]], note: 'Forjado en toda la planta, con el hueco de la escalera (propuesta). Hay que calcularlo: con 5,23 m de luz entre muros hacen falta vigas de más canto que las del altell o un apoyo intermedio.' },
  ],
  railings: [
    { id: 'barandilla-altell', levelId: 'altell', label: 'Barandilla del hueco de la escalera (lado del distribuidor)', points: [[ESC[0], ESC[1]], [ESC[0], r2(y1 - 0.65)]], height: 1.0, material: 'vidrio', spacing: 0, status: 'propuesto', sourceId: S.prop },
    { id: 'barandilla-hueco', levelId: 'altell', label: 'Barandilla del hueco de la escalera (lado del pasillo)', points: [[ESC[0], ESC[1]], [ESC[2], ESC[1]]], height: 1.0, material: 'vidrio', spacing: 0, status: 'propuesto', sourceId: S.prop },
  ],
  views: [
    { id: 'pa-01-pasillo', label: 'Planta alta · pasillo y dormitorios (propuesta)', group: 'interior', eyeLevel: true, roomId: 'distribuidor-alto', elevation: r2(PB_EL + ALTELL), position: [5.5, 0.78, 1.6], target: [15.5, 0.78, 1.4], fov: 70 },
    { id: 'pa-02-dormitorio-2', label: 'Planta alta · dormitorio 2 (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dorm-2', elevation: r2(PB_EL + ALTELL), position: [10.2, 1.8, 1.6], target: [11.6, 5.2, 1.2], fov: 72 },
    { id: 'pa-03-bano', label: 'Planta alta · baño con bañera (propuesta)', group: 'interior', eyeLevel: true, roomId: 'bano-alto', elevation: r2(PB_EL + ALTELL), position: [8.1, 1.7, 1.6], target: [8.4, 5.4, 0.9], fov: 74 },
    { id: 'pa-04-suite', label: 'Planta alta · suite (propuesta)', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [4.4, 1.2, 1.6], target: [1.2, 4.6, 1.0], fov: 74 },
    { id: 'pa-05-dormitorio-3', label: 'Planta alta · dormitorio 3 (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dorm-3', elevation: r2(PB_EL + ALTELL), position: [14.3, 1.75, 1.6], target: [14.9, 5.4, 1.1], fov: 76 },
  ],
};

/**
 * Opción de planta alta con hueco y pasarela (propiedad, 08/12/2026): hueco de 2 m a doble altura en la escalera, que
 * deja ver la altura real de la casa; a un lado, la suite del altell como estaba prevista (sobre el cuarto técnico); al
 * otro, baño y dos dormitorios hacia el algarrobo. Una pasarela metálica en el color de la carpintería une los dos
 * lados junto al frontal B, donde llega la escalera. Abajo, sin dormitorio: baño contra el lateral del cuarto técnico,
 * cocina, escalera, comedor junto al ventanal y salón al fondo. Techo de revoltón también bajo el forjado intermedio.
 * Medidas propuestas, sin cálculo de estructura.
 */
const PS_PUERTA = { kind: 'puerta' as const, sill: 0, height: 2.1, system: { type: 'abatible' as const, leaves: 1, status: 'propuesto' as const }, status: 'propuesto' as const, sourceId: S.prop };
const PS_VENTANA = { kind: 'ventana' as const, status: 'propuesto' as const, sourceId: S.prop };
const PLANTA_PASARELA: NonNullable<ProjectData['plantaPasarela']> = {
  note: 'Propuesta de la propiedad (08/12/2026): hueco de 2 m a doble altura en la escalera; a un lado la suite del altell (sobre el cuarto técnico) y al otro baño y dos dormitorios hacia el algarrobo, unidos por una pasarela metálica azul humo junto al frontal B. Abajo, baño contra el lateral del cuarto técnico, cocina, escalera recta, comedor junto al ventanal y salón. Revoltón visto también bajo el forjado intermedio. Sin cálculo de estructura.',
  quitar: [
    'tab-dormitorio', 'tab-pasillo', 'tab-escalera', 'dormitorio', 'pasillo', 'doble-altura',
    'obertura-225-pb', 'puerta-70', 'puerta-bano', 'var-ventana-dormitorio', 'var-ventana-bano', 'var-ventana-alta-1', 'var-ventana-alta-2',
    'armario', 'armario-cristal', 'cama', 'mesita-dorm', 'balda-dorm', 'aplique-dorm-1', 'aplique-dorm-2', 'ducha', 'lavabo', 'inodoro',
    'encimera', 'isla', 'taburete-1', 'taburete-2', 'taburete-3', 'encimera-escalera',
    'mesa-comedor', 'silla-comedor-1', 'silla-comedor-2', 'silla-comedor-3', 'silla-comedor-4',
    'mesa-comedor-redonda', 'silla-redonda-1', 'silla-redonda-2', 'silla-redonda-3', 'silla-redonda-4',
  ],
  walls: [
    { ...PS_TAB_PB, id: 'tab-ps-bano', a: [X_BANO_PB, y0], b: [X_BANO_PB, y1] },
    { ...ALT_TAB, id: 'tab-ps-hueco', a: [X_PS_BANO, y0], b: [X_PS_BANO, r2(Y_PS_PASILLO + TP / 2)] },
    { ...ALT_TAB, id: 'tab-ps-pasillo', a: [r2(X_PS_BANO + TP / 2), Y_PS_PASILLO], b: [x1, Y_PS_PASILLO] },
    { ...ALT_TAB, id: 'tab-ps-dorm-2', a: [X_PS_DORM2, y0], b: [X_PS_DORM2, r2(Y_PS_PASILLO - TP / 2)] },
    { ...ALT_TAB, id: 'tab-ps-dorm-3', a: [X_PS_DORM3, y0], b: [X_PS_DORM3, r2(Y_PS_PASILLO - TP / 2)] },
  ],
  openings: [
    // planta baja
    { ...PS_PUERTA, id: 'ps-puerta-bano-pb', label: 'Puerta del baño (planta baja)', wallId: 'tab-ps-bano', offset: 0.5, width: 0.8 },
    { ...PS_VENTANA, id: 'ps-ventana-bano-pb', label: 'Ventana alta del baño (frontal B)', wallId: 'muro-B', offset: onAB(1.0), width: 0.9, sill: 1.6, height: 0.6, glazed: 'mate', system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-cocina', label: 'Ventana de la cocina (frontal A)', wallId: 'muro-A', offset: onAB(3.6), width: 1.6, sill: 1.0, height: 1.3, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    // planta alta
    { ...PS_PUERTA, id: 'ps-puerta-bano', swing: { hinge: 'inicio', dir: -1 }, label: 'Puerta del baño (planta alta)', wallId: 'tab-ps-pasillo', offset: 0.3, width: 0.8 },
    { ...PS_PUERTA, id: 'ps-puerta-dorm-2', swing: { hinge: 'inicio', dir: -1 }, label: 'Puerta del dormitorio 2', wallId: 'tab-ps-pasillo', offset: r2(12.15 - X_PS_BANO - TP / 2), width: 0.8 },
    { ...PS_PUERTA, id: 'ps-puerta-dorm-3', swing: { hinge: 'inicio', dir: -1 }, label: 'Puerta del dormitorio 3', wallId: 'tab-ps-pasillo', offset: r2(13.3 - X_PS_BANO - TP / 2), width: 0.8 },
    { ...PS_VENTANA, id: 'ps-ventana-hueco', label: 'Ventana alta del hueco (frontal A)', wallId: 'muro-A', offset: onAB(6.4), width: 1.2, sill: r2(ALTELL + 0.5), height: 1.6, system: { type: 'fijo', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-pasarela', label: 'Ventana sobre la pasarela (frontal B)', wallId: 'muro-B', offset: onAB(6.4), width: 1.2, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-bano', label: 'Ventana del baño (planta alta, frontal A)', wallId: 'muro-A', offset: onAB(8.7), width: 0.8, sill: r2(ALTELL + 1.2), height: 0.8, glazed: 'mate', system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-dorm-2', label: 'Ventana del dormitorio 2 (frontal A)', wallId: 'muro-A', offset: onAB(11.0), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-dorm-3', label: 'Ventana del dormitorio 3 (frontal A)', wallId: 'muro-A', offset: onAB(14.0), width: 1.2, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-dorm-3-lateral', label: 'Ventana del dormitorio 3 (lateral del algarrobo)', wallId: 'muro-derecho', offset: 0.45, width: 1.0, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-pasillo-1', label: 'Ventana del pasillo alto (frontal B)', wallId: 'muro-B', offset: onAB(10.6), width: 1.0, sill: r2(ALTELL + 0.9), height: 1.0, system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-pasillo-2', label: 'Ventana del pasillo alto (frontal B)', wallId: 'muro-B', offset: onAB(13.9), width: 1.0, sill: r2(ALTELL + 0.9), height: 1.0, system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-pasillo-fondo', label: 'Ventana al fondo del pasillo alto (lateral del algarrobo)', wallId: 'muro-derecho', offset: 4.55, width: 0.7, sill: r2(ALTELL + 0.6), height: 1.4, system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
  ],
  rooms: [
    room('bano', 'pb', 'Baño', rect(x0, y0, r2(X_BANO_PB - TP / 2), y1), 'propuesto', S.prop, 'Baño contra el lateral del cuarto técnico (propuesta de la propiedad): ducha de obra al fondo, lavabo e inodoro contra el lateral y armario de toallas.'),
    room('dia', 'pb', 'Cocina, comedor y estar', rect(r2(X_BANO_PB + TP / 2), y0, x1, y1), 'propuesto', S.prop, 'Cocina junto al baño, escalera recta, comedor junto al ventanal y salón al fondo. Doble altura solo en el hueco de 2 m de la escalera; el resto, con techo de revoltón a 2,50 m.'),
    room('altell', 'altell', 'Suite (altell)', rect(x0, y0, X_HUECO_0, y1), 'propuesto', S.prop, 'La suite del altell como estaba prevista, sobre el cuarto técnico, con la terraza; se abre al hueco con barandilla.'),
    room('bano-alto', 'altell', 'Baño (planta alta)', rect(r2(X_PS_BANO + TP / 2), y0, r2(X_PS_DORM2 - TP / 2), r2(Y_PS_PASILLO - TP / 2)), 'propuesto', S.prop, 'Baño de los dormitorios, con bañera bajo la ventana del frontal A.'),
    room('dorm-2', 'altell', 'Dormitorio 2', rect(r2(X_PS_DORM2 + TP / 2), y0, r2(X_PS_DORM3 - TP / 2), r2(Y_PS_PASILLO - TP / 2)), 'propuesto', S.prop, 'Dormitorio doble con ventana al frontal A.'),
    room('dorm-3', 'altell', 'Dormitorio 3', rect(r2(X_PS_DORM3 + TP / 2), y0, x1, r2(Y_PS_PASILLO - TP / 2)), 'propuesto', S.prop, 'Dormitorio doble en la esquina del algarrobo, con ventanas al frontal A y al lateral.'),
    room('pasillo-alto', 'altell', 'Pasillo (planta alta)', rect(X_HUECO_1, r2(Y_PS_PASILLO + TP / 2), x1, y1), 'propuesto', S.prop, 'Pasillo de ≈1,0 m junto al frontal B, desde la pasarela.'),
  ],
  slabs: [
    { id: 'forjado-altell', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(x0, y0, X_HUECO_0, y1), note: 'Forjado de la suite con revoltón cerámico visto por debajo (propiedad). Sistema y cálculo pendientes del arquitecto.' },
    { id: 'forjado-ps-dormitorios', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(X_HUECO_1, y0, x1, y1), note: 'Forjado de los dormitorios con revoltón visto por debajo (propiedad). 8 m de largo con 5,23 m de luz entre muros: hay que calcularlo (canto de las vigas o apoyo intermedio).' },
    { id: 'pasarela-metalica', levelId: 'altell', thickness: 0.12, material: 'metal', status: 'propuesto', sourceId: S.prop, polygon: rect(X_HUECO_0, Y_PASARELA, X_HUECO_1, y1), note: 'Pasarela metálica en el color de la carpintería (azul humo), de 2,00 × 1,13 m, junto al frontal B: une la suite con la parte de los dormitorios y recibe la escalera. Perfiles y chapa a definir.' },
  ],
  railings: [
    { id: 'barandilla-altell', levelId: 'altell', label: 'Barandilla de la suite hacia el hueco', points: [[X_HUECO_0, y0], [X_HUECO_0, Y_PASARELA]], height: 1.0, material: 'vidrio', spacing: 0, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
    { id: 'barandilla-pasarela', levelId: 'altell', label: 'Barandilla de la pasarela', points: [[ESC_PS[2], Y_PASARELA], [X_HUECO_1, Y_PASARELA]], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
    { id: 'barandilla-escalera', levelId: 'pb', label: 'Barandilla de la escalera', points: [[ESC_PS[2], ESC_PS[1]], [ESC_PS[2], ESC_PS[3]]], rise: [0.19, ALTELL], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
  ],
  stairs: [
    { id: 'escalera', fromLevel: 'pb', toLevel: 'altell', rect: ESC_PS, up: '+y', topFlush: true, openUnderFrom: 1.4, risers: 15, status: 'propuesto', sourceId: S.prop, note: 'Escalera recta de 1,20 m que sube hacia el frontal B y desembarca en la pasarela: 15 tabicas de ≈0,187 m y 14 huellas de ≈0,27 m, volada a partir del primer metro para dejar ver la cocina (propuesta).' },
  ],
  pendants: [
    { id: 'lamparas-isla', location: 'isla', label: 'Sobre la isla', points: [[3.9, 3.5], [4.4, 3.5], [4.9, 3.5]], bottom: 1.65, status: 'propuesto', note: 'Tres piezas sobre la isla de la cocina.' },
    { id: 'lamparas-salon', location: 'salon', label: 'Sobre la mesa de comedor', points: [[9.4, 1.85], [9.9, 1.85], [10.4, 1.85]], bottom: 1.6, status: 'propuesto', note: 'Tres piezas sobre la mesa de comedor del ventanal.' },
  ],
  views: [
    { id: 'ps-01-comedor-hueco', label: 'Hueco y pasarela · comedor y doble altura (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [12.2, 4.6, 1.6], target: [6.6, 1.2, 2.6], fov: 76 },
    { id: 'ps-02-cocina', label: 'Hueco y pasarela · cocina y baño (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [5.75, 0.75, 1.6], target: [2.4, 5.0, 1.0], fov: 78 },
    { id: 'ps-03-doble-altura', label: 'Hueco y pasarela · mirando arriba (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [7.65, 0.7, 1.5], target: [6.4, 3.2, 4.9], fov: 82 },
    { id: 'ps-04-pasarela', label: 'Hueco y pasarela · desde el pasillo alto (propuesta)', group: 'interior', eyeLevel: true, roomId: 'pasillo-alto', elevation: r2(PB_EL + ALTELL), position: [10.9, 5.0, 1.6], target: [3.0, 2.4, 0.6], fov: 74 },
    { id: 'ps-05-suite', label: 'Hueco y pasarela · suite (propuesta)', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [1.0, 1.2, 1.6], target: [9.0, 3.6, 0.8], fov: 74 },
    { id: 'ps-06-dormitorio-2', label: 'Hueco y pasarela · dormitorio 2 (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dorm-2', elevation: r2(PB_EL + ALTELL), position: [12.7, 4.0, 1.6], target: [10.6, 0.4, 0.9], fov: 74 },
    { id: 'ps-07-pasillo', label: 'Hueco y pasarela · pasillo alto (propuesta)', group: 'interior', eyeLevel: true, roomId: 'pasillo-alto', elevation: r2(PB_EL + ALTELL), position: [15.7, 5.0, 1.6], target: [6.0, 4.9, 1.2], fov: 70 },
    { id: 'ps-08-bano', label: 'Hueco y pasarela · baño alto (propuesta)', group: 'interior', eyeLevel: true, roomId: 'bano-alto', elevation: r2(PB_EL + ALTELL), position: [9.8, 4.1, 1.6], target: [8.7, 0.5, 0.8], fov: 76 },
  ],
};

/**
 * Opción de dos plantas con la escalera en el centro (propiedad, 11/12/2026): abajo baño junto al cuarto técnico,
 * cocina, escalera en el centro de la casa y comedor y salón junto al ventanal; arriba, planta completa sin hueco
 * (confirmada por la propiedad el 11/12/2026): suite sobre el cuarto técnico, baño, pasillo junto al frontal A y
 * dos dormitorios. Revoltón visto bajo el forjado. Medidas propuestas, sin cálculo de estructura.
 */
const EC_PUERTA = (dir?: 1 | -1) => ({ ...PS_PUERTA, ...(dir ? { swing: { hinge: 'inicio' as const, dir } } : {}) });
const PLANTA_CENTRAL: NonNullable<ProjectData['plantaCentral']> = {
  note: 'Propuesta (11/12/2026): dos plantas con la escalera recta en el centro de la casa. Abajo, baño junto al cuarto técnico, cocina con isla, escalera, y comedor y salón junto al ventanal. Arriba, planta completa (confirmada por la propiedad): suite sobre el cuarto técnico, baño, pasillo junto al frontal A y dos dormitorios hacia el frontal B. Revoltón visto bajo el forjado. Sin cálculo de estructura.',
  quitar: PLANTA_PASARELA.quitar,
  walls: [
    { ...PS_TAB_PB, id: 'tab-ps-bano', a: [X_BANO_PB, y0], b: [X_BANO_PB, y1] },
    { ...ALT_TAB, id: 'tab-ec-suite', a: [EC_X_SUITE, y0], b: [EC_X_SUITE, y1] },
    { ...ALT_TAB, id: 'tab-ec-pasillo-1', a: [r2(EC_X_SUITE + TP / 2), EC_Y_LLEGADA], b: [r2(EC_X0 - TP), EC_Y_LLEGADA] },
    { ...ALT_TAB, id: 'tab-ec-hueco-1', a: [r2(EC_X0 - TP / 2), r2(EC_Y_LLEGADA - TP / 2)], b: [r2(EC_X0 - TP / 2), y1] },
    { ...ALT_TAB, id: 'tab-ec-hueco-2', a: [r2(EC_X1 + TP / 2), r2(EC_Y_LLEGADA - TP / 2)], b: [r2(EC_X1 + TP / 2), y1] },
    { ...ALT_TAB, id: 'tab-ec-pasillo-2', a: [r2(EC_X1 + TP), EC_Y_LLEGADA], b: [r2(EC_X_DORM3 - TP / 2), EC_Y_LLEGADA] },
    { ...ALT_TAB, id: 'tab-ec-dorm-3', a: [EC_X_DORM3, y0], b: [EC_X_DORM3, y1] },
  ],
  openings: [
    ...PLANTA_PASARELA.openings.filter((o) => ['ps-puerta-bano-pb', 'ps-ventana-bano-pb', 'ps-ventana-cocina'].includes(o.id)),
    { ...EC_PUERTA(), id: 'ec-puerta-suite', label: 'Puerta de la suite', wallId: 'tab-ec-suite', offset: 0.3, width: 0.8 },
    { ...EC_PUERTA(1), id: 'ec-puerta-bano', label: 'Puerta del baño (planta alta)', wallId: 'tab-ec-pasillo-1', offset: 0.3, width: 0.8 },
    { ...EC_PUERTA(1), id: 'ec-puerta-dorm-2', label: 'Puerta del dormitorio 2', wallId: 'tab-ec-pasillo-2', offset: 0.25, width: 0.8 },
    { ...EC_PUERTA(), id: 'ec-puerta-dorm-3', label: 'Puerta del dormitorio 3', wallId: 'tab-ec-dorm-3', offset: 0.3, width: 0.8 },
    { ...PS_VENTANA, id: 'ec-ventana-suite', label: 'Ventana de la suite (frontal B)', wallId: 'muro-B', offset: onAB(0.9), width: 1.0, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-bano', label: 'Ventana del baño (planta alta)', wallId: 'muro-B', offset: onAB(5.6), width: 0.8, sill: r2(ALTELL + 1.2), height: 0.8, glazed: 'mate', system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-escalera', label: 'Ventana sobre la escalera (frontal B)', wallId: 'muro-B', offset: onAB(r2(EC_X0 + 0.15)), width: 0.9, sill: r2(ALTELL + 0.6), height: 1.4, system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-dorm-2', label: 'Ventana del dormitorio 2 (frontal B)', wallId: 'muro-B', offset: onAB(9.4), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-dorm-3', label: 'Ventana del dormitorio 3 (frontal B)', wallId: 'muro-B', offset: onAB(15.2), width: 0.6, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 1, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-dorm-3-a', label: 'Ventana del dormitorio 3 (frontal A)', wallId: 'muro-A', offset: onAB(12.85), width: 1.0, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-dorm-3-lateral', label: 'Ventana del dormitorio 3 (lateral del algarrobo)', wallId: 'muro-derecho', offset: 2.0, width: 1.2, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-pasillo-1', label: 'Ventana del pasillo alto (frontal A)', wallId: 'muro-A', offset: onAB(6.0), width: 1.2, sill: r2(ALTELL + 0.6), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ec-ventana-pasillo-2', label: 'Ventana del pasillo alto (frontal A)', wallId: 'muro-A', offset: onAB(10.4), width: 1.2, sill: r2(ALTELL + 0.6), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
  ],
  rooms: [
    ...PLANTA_PASARELA.rooms.filter((r) => r.levelId === 'pb').map((r) => (r.id === 'dia' ? { ...r, note: 'Cocina con isla junto al baño, escalera en el centro de la casa, y comedor y salón junto al ventanal. Techo de revoltón a 2,50 m.' } : r)),
    room('altell', 'altell', 'Suite (planta alta)', rect(x0, y0, r2(EC_X_SUITE - TP / 2), y1), 'propuesto', S.prop, 'Suite sobre el cuarto técnico, con la terraza.'),
    room('pasillo-alto', 'altell', 'Pasillo (planta alta)', rect(r2(EC_X_SUITE + TP / 2), y0, r2(EC_X_DORM3 - TP / 2), r2(EC_Y_LLEGADA - TP / 2)), 'propuesto', S.prop, 'Llegada de la escalera y pasillo de ≈1,15 m junto al frontal A, con ventanas sobre el porche.'),
    room('bano-alto', 'altell', 'Baño (planta alta)', rect(r2(EC_X_SUITE + TP / 2), r2(EC_Y_LLEGADA + TP / 2), r2(EC_X0 - TP), y1), 'propuesto', S.prop, 'Baño compartido con bañera, junto a la escalera.'),
    room('dorm-2', 'altell', 'Dormitorio 2', rect(r2(EC_X1 + TP), r2(EC_Y_LLEGADA + TP / 2), r2(EC_X_DORM3 - TP / 2), y1), 'propuesto', S.prop, 'Dormitorio doble hacia el frontal B.'),
    room('dorm-3', 'altell', 'Dormitorio 3', rect(r2(EC_X_DORM3 + TP / 2), y0, x1, y1), 'propuesto', S.prop, 'Dormitorio en la esquina del algarrobo, con ventanas a los dos frontales y al lateral.'),
  ],
  slabs: [
    { id: 'forjado-altell', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(x0, y0, EC_X0, y1), note: 'Forjado de la mitad del cuarto técnico, con revoltón visto. Cálculo pendiente.' },
    { id: 'forjado-ec-rellano', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(EC_X0, y0, EC_X1, EC_Y_LLEGADA), note: 'Rellano de llegada de la escalera.' },
    { id: 'forjado-ec-algarrobo', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(EC_X1, y0, x1, y1), note: 'Forjado de la mitad del algarrobo, con revoltón visto: 7,3 m de largo y 5,23 m de luz. Cálculo pendiente.' },
  ],
  railings: [
    { id: 'barandilla-escalera', levelId: 'pb', label: 'Barandilla de la escalera (lado de la cocina)', points: [[EC_X0, ESC_EC[3]], [EC_X0, EC_Y_LLEGADA]], rise: [0.19, ALTELL], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
    { id: 'barandilla-ec-salon', levelId: 'pb', label: 'Barandilla de la escalera (lado del salón)', points: [[EC_X1, ESC_EC[3]], [EC_X1, EC_Y_LLEGADA]], rise: [0.19, ALTELL], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
  ],
  stairs: [
    { id: 'escalera', fromLevel: 'pb', toLevel: 'altell', rect: ESC_EC, up: '-y', topFlush: true, openUnderFrom: 4.4, risers: 15, status: 'propuesto', sourceId: S.prop, note: 'Escalera recta de 1,20 m en el centro de la casa: arranca junto al frontal B y sube hacia el frontal A, donde desembarca en el pasillo alto. 15 tabicas de ≈0,187 m y 14 huellas de ≈0,28 m; volada a partir de los primeros peldaños (propuesta).' },
  ],
  pendants: [
    { id: 'lamparas-isla', location: 'isla', label: 'Sobre la isla', points: [[4.7, 3.5], [5.2, 3.5], [5.7, 3.5]], bottom: 1.65, status: 'propuesto', note: 'Tres piezas sobre la isla de la cocina.' },
    { id: 'lamparas-salon', location: 'salon', label: 'Sobre la mesa de comedor', points: [[9.9, 1.85], [10.4, 1.85], [10.9, 1.85]], bottom: 1.6, status: 'propuesto', note: 'Tres piezas sobre la mesa de comedor.' },
  ],
  views: [
    { id: 'ec-01-salon-escalera', label: 'Escalera central · salón y escalera (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [14.2, 4.2, 1.6], target: [7.0, 2.2, 1.3], fov: 74 },
    { id: 'ec-02-cocina', label: 'Escalera central · cocina (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [7.2, 0.8, 1.6], target: [3.0, 4.8, 1.0], fov: 78 },
    { id: 'ec-03-pasillo', label: 'Escalera central · pasillo alto (propuesta)', group: 'interior', eyeLevel: true, roomId: 'pasillo-alto', elevation: r2(PB_EL + ALTELL), position: [12.2, 0.85, 1.6], target: [5.0, 0.85, 1.2], fov: 72 },
    { id: 'ec-04-suite', label: 'Escalera central · suite (propuesta)', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [4.6, 1.0, 1.6], target: [1.0, 4.6, 0.9], fov: 76 },
    { id: 'ec-05-dormitorio-2', label: 'Escalera central · dormitorio 2 (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dorm-2', elevation: r2(PB_EL + ALTELL), position: [11.7, 1.75, 1.6], target: [9.4, 5.2, 0.9], fov: 76 },
    { id: 'ec-06-dormitorio-3', label: 'Escalera central · dormitorio 3 (propuesta)', group: 'interior', eyeLevel: true, roomId: 'dorm-3', elevation: r2(PB_EL + ALTELL), position: [15.7, 5.15, 1.6], target: [12.9, 1.0, 0.9], fov: 78 },
  ],
};

/**
 * Opción «Vinoteca y escalera de caracol» (plano R11 de la propiedad, 17/12/2026): abajo, vinoteca de 2 m contra el lateral
 * del cuarto técnico, baño de 2,00 × 3,00 m junto al frontal B, cocina en L con isla, caracol de Ø 2,00 m contra el frontal B
 * junto al acceso, comedor junto al ventanal y estar con chimenea al fondo. Arriba, el caracol llega a una pasarela de acero
 * de 1,00 m junto al frontal B que une la suite (sobre el cuarto técnico) con el baño y los dos dormitorios, como en la opción
 * de hueco y pasarela. El plano R11 solo dibuja la planta baja y el desembarco: la planta alta se toma de esa opción.
 * Planta conceptual: el técnico debe definir el giro, los peldaños, la altura libre bajo la pasarela, apoyos y anclajes.
 */
const PLANTA_CARACOL: NonNullable<ProjectData['plantaCaracol']> = {
  note: 'Plano R11 de la propiedad (17/12/2026): vinoteca de 2 m, baño de 2,00 × 3,00 m, cocina en L con isla, escalera de caracol de Ø 2,00 m y pasarela de acero de 1,00 m junto a la pared del acceso, comedor junto al ventanal y estar con chimenea. El acceso pasa a 8,00 m del lateral izquierdo (confirmado por la propiedad el 17/12/2026; antes a 9,80 m). Arriba, la pasarela une la suite con dos dormitorios y el baño, que va en la esquina derecha (propiedad, 17/12/2026; el R11 no dibuja esta planta). Planta conceptual, sin cálculo: el técnico define el caracol.',
  quitar: [...PLANTA_PASARELA.quitar, 'estufa', 'chimenea-obra', 'sofa-b', 'banco-recibidor', 'colgadores-recibidor', 'barandilla-escalera', 'isla-boceto', 'x-ducha', 'x-cocina-1', 'x-cocina-2'],
  walls: [
    { ...PS_TAB_PB, id: 'tab-cr-bano', a: [CR_X_BANO, r2(CR_Y_BANO - TP / 2)], b: [CR_X_BANO, y1] },
    { ...PS_TAB_PB, id: 'tab-cr-vinoteca', a: [x0, CR_Y_BANO], b: [r2(CR_X_BANO - TP / 2), CR_Y_BANO] },
    { ...ALT_TAB, id: 'tab-ps-hueco', a: [r2(CR_HUECO_1 + TP / 2), y0], b: [r2(CR_HUECO_1 + TP / 2), CR_Y_PASARELA] },
    { ...ALT_TAB, id: 'tab-ps-pasillo', a: [r2(CR_HUECO_1 + TP), CR_Y_PASILLO], b: [x1, CR_Y_PASILLO] },
    { ...ALT_TAB, id: 'tab-ps-dorm-2', a: [CR_X_DORM2, y0], b: [CR_X_DORM2, r2(CR_Y_PASILLO - TP / 2)] },
    { ...ALT_TAB, id: 'tab-ps-dorm-3', a: [CR_X_BANO_ALTO, y0], b: [CR_X_BANO_ALTO, r2(CR_Y_PASILLO - TP / 2)] },
  ],
  openings: [
    // planta alta: la obertura de la suite arranca en el borde de la puerta de la cocina (propiedad, 18/12)
    {
      id: 'obertura-225-altell', label: 'Obertura de 2,25 m (suite)', wallId: 'muro-A', kind: 'cristalera', offset: onAB(r2(3.3 + 2.0 - 2.25)), width: 2.25, sill: r2(ALTELL + 1.1), height: 1.3,
      system: null, status: 'propuesto', sourceId: S.prop,
      note: 'Indicado por la propiedad (18/12): la ventana de la suite empieza en el borde de la puerta de 2,00 m de la cocina del lado de la escalera (visto desde fuera, el borde izquierdo de P-03) y sigue 2,25 m hacia el cuarto técnico. Antepecho de 1,10 m y altura de 1,30 m, como antes.',
    },
    // planta baja
    {
      id: 'puerta-120', label: 'Puerta de entrada (0,90 m, medida en obra)', wallId: 'muro-B', kind: 'puerta', offset: onAB(CR_PUERTA_X), width: CR_PUERTA_ANCHO, sill: 0, height: 2.1,
      system: { type: 'abatible', leaves: 1, status: 'propuesto' }, swing: { hinge: 'inicio', dir: -1 }, entrance: true, status: 'confirmado', sourceId: S.prop,
      note: 'Medida en obra por la propiedad (21/12/2026): hueco de 0,90 m a 8,00 m del lateral izquierdo y a 7,25 m del lateral derecho, contados desde el bloque (sin acabado), es decir de 8,20 a 9,10 m en el modelo. El plano R11 (17/12/2026) dibujaba 1,25 m a 8,00 m. Ojo: 8,00 + 0,90 + 7,25 = 16,15 m de largo interior medido, 22 cm más que el modelo (15,93 m entre bloques): pendiente de aclarar dónde están. La solera de la entrada empieza en 9,60 m: con la puerta aquí habría que alargarla.',
    },
    { ...PS_PUERTA, id: 'cr-puerta-bano', swing: { hinge: 'fin', dir: 1 }, label: 'Puerta del baño', wallId: 'tab-cr-vinoteca', offset: 1.1, width: 0.8, note: 'Plano R11: puerta en el tabique de la vinoteca, junto a la cocina.' },
    { ...PS_VENTANA, kind: 'puerta', swing: { hinge: 'fin', dir: -1 }, id: 'cr-ventana-bano', label: 'Puerta de cristal del baño (planta baja, frontal B)', wallId: 'muro-B', offset: onAB(1.55), width: 0.7, sill: 0, height: 2.1, glazed: 'transparente', system: { type: 'abatible', leaves: 1, status: 'propuesto' }, note: 'Plano R11: ventana pequeña del baño en el frontal B. La propiedad (18/12) la cambia por una puerta de cristal de 70 cm, como la del baño de arriba; altura, sistema y peldaño exterior, por definir.' },
    { ...PS_VENTANA, kind: 'puerta', id: 'cr-ventana-cocina', label: 'Puerta de 2,00 m de la cocina (frontal A)', wallId: 'muro-A', offset: onAB(3.3), width: 2.0, sill: 0, height: 2.1, glazed: 'transparente', system: { type: 'corredera', leaves: 2, status: 'propuesto' }, note: 'Plano R11: hueco de 2,00 m en el frontal A, a 3,00 m del extremo izquierdo. La propiedad confirma que es puerta (17/12); corredera acristalada de dos hojas y altura de 2,10 m propuestas, por definir con el carpintero. Sustituye a la puerta exterior del dormitorio de 1,50 m.' },
    // planta alta: dos dormitorios hacia el caracol y baño en la esquina derecha (propiedad, 17/12/2026)
    { ...PS_PUERTA, id: 'ps-puerta-dorm-2', swing: { hinge: 'inicio', dir: -1 }, label: 'Puerta del dormitorio 2', wallId: 'tab-ps-pasillo', offset: r2(CR_X_DORM2 - TP / 2 - 0.9 - CR_HUECO_1 - TP), width: 0.8 },
    { ...PS_PUERTA, id: 'ps-puerta-dorm-3', swing: { hinge: 'inicio', dir: -1 }, label: 'Puerta del dormitorio 3', wallId: 'tab-ps-pasillo', offset: r2(CR_X_BANO_ALTO - TP / 2 - 0.9 - CR_HUECO_1 - TP), width: 0.8 },
    { ...PS_PUERTA, id: 'ps-puerta-bano', swing: { hinge: 'fin', dir: -1 }, label: 'Puerta del baño (planta alta)', wallId: 'tab-ps-pasillo', offset: r2(CR_X_BANO_ALTO + TP / 2 + 0.1 - CR_HUECO_1 - TP), width: 0.8 },
    // sin ventanas en el pasillo alto ni sobre la pasarela, ni la alta del hueco del frontal A (V-05 de los A3) (propiedad, 18/12)
    { ...PS_VENTANA, id: 'ps-ventana-dorm-2', label: 'Ventana del dormitorio 2 (frontal A)', wallId: 'muro-A', offset: onAB(8.6), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-dorm-3', label: 'Ventana del dormitorio 3 (frontal A)', wallId: 'muro-A', offset: onAB(11.6), width: 1.4, sill: r2(ALTELL + 0.9), height: 1.2, system: { type: 'abatible', leaves: 2, status: 'propuesto' } },
    { ...PS_VENTANA, id: 'ps-ventana-bano', label: 'Balconera de cristal del baño (planta alta, frontal A)', wallId: 'muro-A', offset: onAB(14.2), width: 0.7, sill: ALTELL, height: 2.1, glazed: 'transparente', system: { type: 'abatible', leaves: 1, status: 'propuesto' }, note: 'La propiedad (18/12): la ventana del baño de arriba pasa a ser una puerta de cristal de 70 cm. Sin balcón detrás, necesita barandilla o vidrio de protección por fuera; altura, sistema y protección, por definir.' },
    // sin ventana en el lateral derecho (alzado del algarrobo) (propiedad, 18/12)
  ],
  rooms: [
    room('bano', 'pb', 'Baño', rect(x0, r2(CR_Y_BANO + TP / 2), r2(CR_X_BANO - TP / 2), y1), 'propuesto', S.prop, 'Plano R11: baño de 2,00 × 3,24 m (alargado con el lateral de la cocina, 17/12) junto al frontal B, con inodoro y ducha contra el lateral, lavabo contra el tabique de la cocina y ventana alta.'),
    room('dia', 'pb', 'Vinoteca, cocina, comedor y estar', [[x0, y0], [x1, y0], [x1, y1], [CR_COC_X0, y1], [CR_COC_X0, r2(CR_Y_BANO - TP / 2)], [x0, r2(CR_Y_BANO - TP / 2)]], 'propuesto', S.prop, 'Plano R11: vinoteca, cocina en L con isla, caracol junto al acceso, paso libre bajo el hueco, comedor junto al ventanal y estar con chimenea. Doble altura solo en el hueco del caracol; el resto, con techo de revoltón a 2,50 m.'),
    room('altell', 'altell', 'Suite (altell)', rect(x0, y0, CR_HUECO_0, y1), 'propuesto', S.prop, 'La suite del altell sobre el cuarto técnico, con la terraza; se abre al hueco del caracol con barandilla.'),
    room('dorm-2', 'altell', 'Dormitorio 2', rect(r2(CR_HUECO_1 + TP), y0, r2(CR_X_DORM2 - TP / 2), r2(CR_Y_PASILLO - TP / 2)), 'propuesto', S.prop, 'Dormitorio doble junto al hueco del caracol, con ventana al frontal A.'),
    room('dorm-3', 'altell', 'Dormitorio 3', rect(r2(CR_X_DORM2 + TP / 2), y0, r2(CR_X_BANO_ALTO - TP / 2), r2(CR_Y_PASILLO - TP / 2)), 'propuesto', S.prop, 'Dormitorio doble con ventana al frontal A.'),
    room('bano-alto', 'altell', 'Baño (planta alta)', rect(r2(CR_X_BANO_ALTO + TP / 2), y0, x1, r2(CR_Y_PASILLO - TP / 2)), 'propuesto', S.prop, 'Baño en la esquina derecha (propiedad, 17/12/2026), con bañera contra el lateral del algarrobo. La chimenea del estar sube por su rincón del frontal A.'),
    room('pasillo-alto', 'altell', 'Pasillo (planta alta)', rect(CR_HUECO_1, CR_Y_PASARELA, x1, y1), 'propuesto', S.prop, 'Pasillo de 1,00 m junto al frontal B, a continuación de la pasarela.'),
  ],
  slabs: [
    { id: 'forjado-altell', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(x0, y0, CR_HUECO_0, y1), note: 'Forjado de la suite con revoltón visto. Cálculo pendiente.' },
    { id: 'forjado-ps-dormitorios', levelId: 'altell', thickness: SLAB, ceiling: 'revolton', status: 'propuesto', sourceId: S.prop, polygon: rect(CR_HUECO_1, y0, x1, y1), note: 'Forjado de los dormitorios con revoltón visto: 8,3 m de largo y 5,23 m de luz entre muros. Hay que calcularlo.' },
    { id: 'pasarela-metalica', levelId: 'altell', thickness: 0.12, material: 'metal', status: 'propuesto', sourceId: S.prop, polygon: rect(CR_HUECO_0, CR_Y_PASARELA, CR_HUECO_1, y1), note: 'Plano R11, hoja 2: puente de acero de 2,00 m entre los bordes del altillo y 1,00 m de fondo junto a la pared de la entrada, en acero azul claro (se dibuja en el color de la carpintería). El plano anterior indicaba 2,20 m de luz: medir el hueco terminado. El R11 la sitúa a +2,60; en el modelo el altell está a +2,80 (2,50 m libres y forjado de 0,30). Perfiles, apoyos y anclajes por definir.' },
  ],
  railings: [
    { id: 'barandilla-altell', levelId: 'altell', label: 'Barandilla de la suite hacia el hueco', points: [[CR_HUECO_0, y0], [CR_HUECO_0, CR_Y_PASARELA]], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop },
    { id: 'barandilla-pasarela', levelId: 'altell', label: 'Barandilla de la pasarela', points: [[CR_HUECO_0, CR_Y_PASARELA], [CR_EJE[0], CR_Y_PASARELA]], height: 1.0, material: 'barrotes', spacing: 0.11, color: 'carpinteria', status: 'propuesto', sourceId: S.prop, note: 'Desde la suite hasta el eje del caracol; la otra mitad queda libre para el desembarco.' },
  ],
  stairs: [
    {
      id: 'escalera', fromLevel: 'pb', toLevel: 'altell', rect: CR_ESC, up: '+x', caracol: { inicio: 0, giro: 360 }, huecoLlegada: [CR_ESC[0], CR_ESC[1], CR_ESC[2], CR_Y_PASARELA], topFlush: true, risers: 15, status: 'propuesto', sourceId: S.prop,
      note: 'Plano R11: escalera de caracol de Ø 2,00 m aprox. contra el frontal B, a 0,10 m de la cocina y 0,60 m del acceso; el último peldaño llega junto al eje, a la pasarela. Esquema del modelo: una vuelta completa con 15 tabicas de ≈0,19 m, arrancando hacia el acceso. Bajo la pasarela solo quedan ≈2,0 m libres sobre los cuatro primeros peldaños: el técnico debe definir el giro, los peldaños, la altura libre bajo la plataforma, las protecciones, los apoyos y los anclajes. Peldaños esquemáticos, no válidos para fabricación.',
    },
  ],
  traces: (['pb', 'altell'] as const).map((lv) => ({
    id: `cr-bajante-${lv}`, levelId: lv, kind: 'nota' as const, label: 'Bajante de los desagües de la planta alta', circle: { c: [r2(x1 - 0.1), 1.92] as Vec2, r: 0.07 }, sourceId: S.prop,
    note: 'Plano R11 (marca 03) y propiedad (17/12/2026): el tubo que sube junto a la chimenea, contra el lateral derecho, es la bajante de los desagües del baño de la planta alta. Diámetro supuesto (Ø 110 mm); trazado, registro y forrado por definir.',
  })),
  pendants: [
    { id: 'lamparas-isla', location: 'isla', label: 'Sobre la isla', points: [[r2(CR_ISLA[0] - 0.45), CR_ISLA[1]], [r2(CR_ISLA[0] + 0.45), CR_ISLA[1]]], bottom: 1.65, status: 'propuesto', note: 'Dos piezas sobre la isla.' },
    { id: 'lamparas-salon', location: 'salon', label: 'Sobre la mesa de comedor', points: [[CR_MESA[0], r2(CR_MESA[1] - 0.55)], [CR_MESA[0], CR_MESA[1]], [CR_MESA[0], r2(CR_MESA[1] + 0.55)]], bottom: 1.6, status: 'propuesto', note: 'Tres piezas sobre la mesa de comedor.' },
  ],
  views: [
    { id: 'cr-01-comedor', label: 'Vinoteca y caracol · comedor, caracol y cocina (R11)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [13.2, 1.3, 1.6], target: [5.0, 4.2, 1.4], fov: 74 },
    { id: 'cr-02-cocina', label: 'Vinoteca y caracol · cocina y vinoteca (R11)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [7.5, 2.2, 1.6], target: [0.4, 2.9, 1.1], fov: 78 },
    { id: 'cr-03-caracol', label: 'Vinoteca y caracol · el caracol y la pasarela (R11)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [7.4, 1.1, 1.5], target: [6.7, 4.6, 3.0], fov: 80 },
    { id: 'cr-04-entrada', label: 'Vinoteca y caracol · desde el acceso (R11)', group: 'interior', eyeLevel: true, roomId: 'dia', elevation: PB_EL, position: [8.9, 4.9, 1.6], target: [15.5, 1.0, 1.2], fov: 78 },
    { id: 'cr-05-suite', label: 'Vinoteca y caracol · suite y pasarela (R11)', group: 'interior', eyeLevel: true, roomId: 'altell', elevation: r2(PB_EL + ALTELL), position: [2.2, 1.0, 1.6], target: [9.0, 4.6, 0.6], fov: 74 },
    { id: 'cr-06-pasarela', label: 'Vinoteca y caracol · desde el pasillo alto (R11)', group: 'interior', eyeLevel: true, roomId: 'pasillo-alto', elevation: r2(PB_EL + ALTELL), position: [11.0, 5.0, 1.6], target: [3.0, 3.0, 0.4], fov: 74 },
    { id: 'cr-07-bano-alto', label: 'Vinoteca y caracol · baño en la esquina (R11)', group: 'interior', eyeLevel: true, roomId: 'bano-alto', elevation: r2(PB_EL + ALTELL), position: [15.05, 4.25, 1.6], target: [14.4, 0.4, 0.9], fov: 82 },
    { id: 'cr-08-dormitorio-2', label: 'Vinoteca y caracol · dormitorio 2 (R11)', group: 'interior', eyeLevel: true, roomId: 'dorm-2', elevation: r2(PB_EL + ALTELL), position: [8.7, 4.2, 1.6], target: [10.6, 1.0, 0.8], fov: 80 },
    { id: 'cr-09-bano-bajo', label: 'Vinoteca y caracol · baño de abajo con la puerta de cristal (R11)', group: 'interior', eyeLevel: true, roomId: 'bano', elevation: PB_EL, position: [2.05, 2.55, 1.6], target: [0.4, 4.6, 1.0], fov: 82 },
  ],
};

const PROJECT: ProjectData = {
  id: 'casa-vinallop',
  name: 'Casa Vinallop',
  isTest: false,
  phase: 'reforma',
  // la solera antigua del frontal B se elimina: la solera en L del proyecto va por el frontal A y el lateral
  // la solera actual se sustituye por la del proyecto; la zona de aparcamiento (grava) se mantiene
  site: { ...SITE_REFORMA, pavements: SITE_REFORMA.pavements.filter((p) => p.firme === 'grava'), trees: SITE_REFORMA.trees.map((t) => (t.id === 'algarrobo' ? { ...t, c: ALGARROBO } : t)) },
  version: '1.0 · bocetos, respuestas, fotos de la parcela, informe (16,33 m), ancho medido en obra (5,83 m) y referencias de diseño',
  levels: [
    { id: 'pb', name: 'Planta baja', elevation: PB_EL, wallHeight: H_PB, elevationStatus: 'documentado' },
    { id: 'altell', name: 'Altell', elevation: r2(PB_EL + ALTELL), wallHeight: r2(H_TOTAL - PB_EL - ALTELL), elevationStatus: 'documentado' },
  ],
  walls,
  openings,
  rooms,
  furniture,
  slabs: [
    { id: 'forjado-altell', levelId: 'altell', thickness: SLAB, status: 'documentado', sourceId: S.prop, polygon: rect(x0, y0, ALT_X1, y1), note: 'Canto de 0,30 m y 2,50 m libres en planta baja (propiedad): cara inferior a 2,50 m y suelo del altell a 2,80 m. El presupuesto PAC26-0052 describe el forjado del altell con vigas de madera y tablero atornillado: sistema pendiente de definir con el arquitecto.' },
  ],
  stairs: [
    {
      id: 'escalera', fromLevel: 'pb', toLevel: 'altell', rect: ESC, up: '+y', upStatus: 'documentado', winderEnd: 0.65, openUnderFrom: ESC_HUECO, risers: 15, status: 'interpretado', sourceId: S.planta,
      note: 'Escalera en L: arranca junto al pasillo (lado del frontal A), sube hacia el frontal B y en el tramo final gira con peldaños compensados para desembarcar en el altell. Sentido indicado por la propiedad; ancho ≈1,20 m y 15 tabicas de ≈0,187 m hasta 2,80 m. Huellas sobre la línea de huella: 10 rectas de 0,25 m en el tramo recto (2,50 m) y 4 compensadas en el giro, de ≈0,25 m a 0,50 m del borde interior; cumple tabica ≤ 0,20 m y huella ≥ 0,22 m sin alargar la escalera. Los peldaños compensados son estrechos junto al eje: lo revisará el arquitecto.',
    },
  ],
  traces,
  outdoor,
  pendants,
  views,
  references,
  checks: [
    { label: 'Dimensiones exteriores', items: [{ source: 'Informe del arquitecto (transmitido por la propiedad)', value: '16,33 × 5,22 m exteriores' }, { source: 'Modelo anterior (cadena del boceto y «5 de ancho»)', value: '15,70 × 5,00 m' }, { source: 'Especificación inicial del estudio', value: '17 × 4,5 × 5 m' }, { source: 'Medida en obra (propiedad, 19/11/2026)', value: '5,43 m de ancho por dentro del bloque de 20 → 5,83 m por fuera; ≈5,23 m libres' }], status: 'documentado', note: 'Largo del informe: 16,33 m. Ancho medido en obra (19/11/2026): 5,43 m por dentro de los muros nuevos de bloque de 20, 5,83 m por fuera (0,30 m más por el frontal A y el resto hacia el B) y ≈5,23 m libres quitando ≈10 cm de acabado por muro. Antes: 16,33 × 5,22 m del informe. La cadena de 15,70 m se interpreta como interior (15,70 + 2 × 0,30 = 16,30 m, a 3 cm del informe; los 3 cm van al estar). El ancho de 5,22 m deja 4,32 m interiores con el muro de 0,60 m del frontal B.' },
    { label: 'Superficie construida', items: [{ source: 'Informe del arquitecto', value: '79,48 m² construidos (estado actual)' }, { source: 'Rectángulo del informe', value: '16,33 × 5,22 = 85,24 m²' }], status: 'pendiente', note: 'No coinciden: la edificación actual no es un rectángulo completo (el anexo es más estrecho en las fotos) o la superficie excluye algún tramo. Pendiente de contrastar con el informe completo.' },
    { label: 'Ventanal del frontal A', items: [{ source: 'Boceto (planta y alzado A)', value: '«OBERTURA 7 M»' }, { source: 'Propiedad / especificación', value: 'Ventanal de 9 m' }, { source: 'Presupuesto PAC26-0052', value: 'Zuncho 40 × 70 cm para el hueco (propuesta del constructor)' }], status: 'pendiente', note: 'Por defecto se dibuja 9 m (6,85–15,85 m, machones de 0,50 y 0,48 m); la variante de 7 m se conserva. Antes de fijarlo: cálculo estructural del arquitecto (dintel, machones, apoyos) y comprobación de que el altell y la escalera no interfieren.' },
    { label: 'Altura del altell (sección)', items: [{ source: 'Propiedad', value: '2,50 m libres por planta + forjado 0,30 m' }, { source: 'Propiedad', value: 'Coronación 6,00 m sobre el terreno; interior elevado 0,36 m' }], status: 'interpretado', note: 'Suelo de planta baja a +0,36 (interior elevado) y suelo del altell a +3,16 sobre el terreno (2,80 m sobre el suelo interior). Libre bajo cubierta: 6,00 − 3,16 − canto de cubierta (0,25) − flecha de la volta (0,10) ≈ 2,49 m en el centro y ≈2,39 m bajo las vigas: justo. Verificable en la vista «Corte longitudinal».' },
    { label: 'Superficie del altell', items: [{ source: 'Calculada sobre el modelo', value: '≈29,8 m² (5,70 × 5,23 m interior)' }], status: 'interpretado', note: 'Resultado del cálculo, no una medida tomada.' },
  ],
  railings: [
    {
      id: 'barandilla-altell', levelId: 'altell', label: 'Barandilla del altell', points: [[ALT_X1, y0], [ALT_X1, r2(y1 - 0.65)]], height: 1.0, material: 'vidrio', spacing: 0, status: 'documentado', sourceId: S.prop,
      note: 'Barandilla de cristal en el borde del altell hacia la doble altura (propiedad). Deja libre el desembarco de la escalera. Altura de 1,00 m (propiedad).',
    },
    {
      id: 'barandilla-escalera', levelId: 'pb', label: 'Barandilla de la escalera', points: [[ESC[2], ESC[1]], [ESC[2], ESC[3]]], rise: [0.19, ALTELL], height: 1.0, material: 'vidrio', spacing: 0, status: 'documentado', sourceId: S.prop,
      note: 'Barandilla de cristal en el lado abierto de la escalera, hacia la zona de día (propiedad). Sigue la pendiente desde el primer peldaño hasta el altell. Altura de 1,00 m (propiedad).',
    },
  ],
  roofOptions: [
    {
      type: 'plana', label: 'Plana (decisión de la propiedad)', pitchDeg: 0, overhang: 0, thickness: 0.25, parapet: 0, status: 'confirmado',
      note: 'Cubierta plana indicada por la propiedad, coronada a 6,00 m sobre el terreno (propiedad, 10/10/2026; los alzados del boceto marcaban 6,20 m), con el interior elevado 0,36 m. El informe del arquitecto describe una cubierta inclinada y el presupuesto PAC26-0052 una plana de viguetas con revoltón: pendiente de contrastar. No está validada técnicamente (pendientes, impermeabilización, desagües y cálculo).',
      ceiling: { type: 'vuelta-catalana', spacing: 0.55, rise: 0.1, status: 'confirmado', note: 'Techo confirmado por la propiedad: vigas vistas color cemento (gris natural mate) y volta catalana de terracota entre vigas, cada 0,55 m cruzando el ancho; flecha de 0,10 m. Sustituye las indicaciones anteriores de vigas blancas, de madera o del mismo color que la volta.' },
    },
    {
      type: 'plana-peto', label: 'Plana con remate ibicenco (propuesta)', pitchDeg: 0, overhang: 0, thickness: 0.25, parapet: 0.45, status: 'propuesto',
      note: 'Propuesta estética exterior: remate blanco continuo y redondeado con peto de 0,45 m. Eleva la coronación a ≈6,65 m. Debe contrastarse con la cubierta inclinada del informe; no sustituye el cálculo ni el diseño de impermeabilización y desagües. No validada técnicamente.',
      ceiling: { type: 'vuelta-catalana', spacing: 0.55, rise: 0.1, status: 'confirmado', note: 'Igual que la opción base: vigas color cemento y volta de terracota.' },
    },
    {
      type: 'un-agua', label: 'Inclinada a un agua (informe)', pitchDeg: 8, overhang: 0.2, thickness: 0.15, status: 'documentado', sourceId: S.informe,
      note: 'Cubierta inclinada según el informe del arquitecto (panel tipo sándwich). Pendiente de 8° y vuelo de 0,20 m a modo de hipótesis: el informe no se ha adjuntado. Se muestra para comparar volumen y altura con la plana.',
      ceiling: { type: 'vuelta-catalana', spacing: 0.55, rise: 0.1, status: 'confirmado', note: 'Interior igual que la opción base.' },
    },
    {
      type: 'un-agua-teja', label: 'Teja a un agua: 6 m en el frontal A, 5 m en el de las puertas (variante)', pitchDeg: r2((Math.atan(1 / W) * 180) / Math.PI), overhang: 0.3, thickness: 0.25, eaves: { y0: 6.0, y1: 5.0 }, tiles: true, status: 'propuesto', sourceId: S.prop,
      note: 'Variante pedida por la propiedad: cubierta inclinada a un agua acabada en teja, con la parte alta (6,00 m) en el frontal A, el del ventanal, y la baja (5,00 m) en el frontal B, el de las dos puertas. Pendiente ≈19 % (≈11°) y vuelo de 0,30 m con canalón en el alero bajo. Los muros bajan a 4,75 m (alero bajo menos el canto de 0,25 m); el frontal A se recrece hasta el faldón y los laterales se cierran con hastiales. El techo interior de volta catalana sigue la pendiente. Consecuencias (con el interior elevado 0,36 m): en el altell la altura libre bajo las vigas iría de ≈2,30 m junto al frontal A a ≈1,40 m junto al frontal B, no cabe la puerta de la terraza ni las ventanas altas del frontal B. Variante descartada por la propiedad (techo horizontal). Pendiente: la teja árabe suele pedir más pendiente (≈30 %): con ≈19 % hace falta una lámina impermeable continua bajo la teja (o teja mixta/plana apta para baja pendiente) según el fabricante y el arquitecto; estructura del faldón sin calcular.',
      ceiling: { type: 'vuelta-catalana', spacing: 0.55, rise: 0.1, status: 'confirmado', note: 'Vigas color cemento y volta de terracota, siguiendo la pendiente de la cubierta.' },
    },
  ],
  measures: [
    { id: 'largo', label: 'Largo exterior (informe)', value: L, unit: 'm', decimals: 2, sourceId: S.informe, status: 'documentado', note: 'Informe del arquitecto. La cadena del boceto (3,5 + 2,5 + 3,5 + 1,20 + 5 = 15,70 m) se toma como interior.' },
    { id: 'cadena', label: 'Cadena de cotas del boceto (interior)', value: 15.7, unit: 'm', decimals: 2, sourceId: S.planta, status: 'interpretado', note: 'Antes se tomaba como exterior (modelo de 15,70 × 5,00 m).' },
    { id: 'superficie-informe', label: 'Superficie construida actual (informe)', value: 79.48, unit: 'm²', decimals: 2, sourceId: S.informe, status: 'documentado', note: 'No coincide con 16,33 × 5,22 = 85,24 m²: pendiente de contrastar.' },
    { id: 'tramo-1', label: 'Tramo dormitorio', value: 3.5, unit: 'm', decimals: 1, sourceId: S.planta, status: 'documentado', note: '«3\'5 METRES»' },
    { id: 'tramo-2', label: 'Tramo baño', value: 2.5, unit: 'm', decimals: 1, sourceId: S.planta, status: 'documentado', note: '«2\'5 M»' },
    { id: 'tramo-3', label: 'Tramo escalera y cocina', value: 3.5, unit: 'm', decimals: 1, sourceId: S.planta, status: 'documentado', note: '«3\'5 M»' },
    { id: 'tramo-4', label: 'Puerta de entrada', value: 1.2, unit: 'm', decimals: 2, sourceId: S.planta, status: 'documentado', note: '«1\'20 M» y «120 cm» en el frontal B' },
    { id: 'tramo-5', label: 'Tramo final (estar)', value: 5, unit: 'm', decimals: 0, sourceId: S.planta, status: 'documentado', note: '«5 METRES»' },
    { id: 'ancho', label: 'Ancho exterior (informe)', value: W, unit: 'm', decimals: 2, sourceId: S.informe, status: 'documentado', note: 'Informe del arquitecto. La propiedad había indicado «5 de ancho».' },
    { id: 'espesor-b', label: 'Muro del frontal B (puerta de entrada)', value: TB, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado' },
    { id: 'espesor', label: 'Resto de muros exteriores', value: T, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado' },
    { id: 'altura', label: 'Altura total sobre el terreno', value: H_TOTAL, unit: 'm', decimals: 2, sourceId: S.prop, status: 'confirmado', note: '6,00 m sobre el terreno (propiedad, 10/10/2026). Los alzados del boceto marcaban «6\'20 METRES».' },
    { id: 'interior-elevado', label: 'Elevación del suelo interior', value: PB_EL, unit: 'm', decimals: 2, sourceId: S.prop, status: 'confirmado', note: 'El interior se eleva 0,36 m sobre el terreno (propiedad, 10/10/2026): escalones en las puertas exteriores.' },
    { id: 'cota-altell', label: 'Suelo del altell', value: ALTELL, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado', note: 'Primero «a 260 cm»; después «altura interior mínima de 2,50 m por piso» con forjado de 0,30 m → 2,80 m.' },
    { id: 'altura-libre', label: 'Altura libre mínima por planta', value: H_LIBRE, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado', note: '«Mínimo 2,50 m por piso» (propiedad).' },
    { id: 'canto-altell', label: 'Canto del forjado del altell', value: SLAB, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado', note: '«Hazlo de 0,30 m» (propiedad).' },
    { id: 'obertura-7', label: 'Obertura del frontal A', value: 7, unit: 'm', decimals: 0, sourceId: S.fa, status: 'confirmado', note: '«OBERTURA 7 M» (planta) y «7 metres» (frontal A). Variante.' },
    { id: 'obertura-9', label: 'Ventanal del frontal A (solicitado)', value: 9, unit: 'm', decimals: 0, sourceId: S.prop, status: 'pendiente', note: 'Solicitado por la propiedad; cabe entre 6,85 y 15,85 m. Pendiente de cálculo estructural.' },
    { id: 'obertura-225', label: 'Oberturas de 2,25 m', value: 2.25, unit: 'm', decimals: 2, sourceId: S.planta, status: 'documentado', note: '«OBERTURA: 225 CM»; «2,25 m» dos veces en el frontal A' },
    { id: 'puerta-70', label: 'Puerta del frontal B', value: 0.7, unit: 'm', decimals: 2, sourceId: S.fb, status: 'documentado', note: '«70 cm»; es una puerta (propiedad)' },
    { id: 'altura-7m', label: 'Altura de la obertura de 7 m', value: H_VENTANAL, unit: 'm', decimals: 2, sourceId: S.prop, status: 'confirmado', note: '2,50 m (propiedad, 18/10/2026). En el alzado A se había medido ≈3,15 m.' },
    { id: 'altura-225', label: 'Altura de la obertura de 2,25 m (planta baja)', value: 2.4, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado', note: '«Es ok 2,40 m» (propiedad). Queda bajo el forjado del altell (cara inferior a 2,50 m).' },
    { id: 'vigas', label: 'Separación de las vigas de la vuelta catalana', value: 0.55, unit: 'm', decimals: 2, sourceId: S.prop, status: 'documentado', note: '«Tal como las tienes y cada 55 cm» (propiedad): cruzan el ancho de la casa.' },
    { id: 'pasillo', label: 'Fondo del pasillo junto al frontal A', value: 0.85, unit: 'm', decimals: 2, sourceId: S.planta, status: 'interpretado', note: 'Libre entre el frontal A y la línea del pasillo.' },
    { id: 'escalera-ancho', label: 'Ancho de la escalera', value: 1.2, unit: 'm', decimals: 1, sourceId: S.planta, status: 'interpretado' },
    { id: 'escalera-peldanos', label: 'Peldaños de la escalera', value: 14, unit: 'ud', decimals: 0, sourceId: S.planta, status: 'interpretado', note: '13 rectos dibujados + giro final.' },
  ],
  sources: [
    { id: S.planta, label: 'Foto del boceto «PLANTA BAIXA»', detail: 'Papel milimetrado A3, con escala gráfica de 1 m y cotas manuscritas.' },
    { id: S.fa, label: 'Foto del boceto «FRONTAL A»', detail: 'Alzado del lado superior de la planta, visto desde fuera (invertido izquierda-derecha).' },
    { id: S.fb, label: 'Foto del boceto «FRONTAL B»', detail: 'Alzado del lado inferior de la planta, visto desde fuera.' },
    { id: S.altell, label: 'Foto del boceto «ALTELL»', detail: 'Contorno del nivel superior con la escalera; sin cotas.' },
    { id: S.prop, label: 'Indicaciones de la propiedad (04/10/2026)', detail: 'Escalera al revés; entrada al baño desde el pasillo y armario al lado (después eliminado); 5 m de ancho; muros de 0,60 m (frontal B) y 0,30 m; armario empotrado; sofá y estufa; cocina con isla; dos duchas, inodoro y lavabo; doble altura y altell a 2,60 m; puerta de 70 cm; cubierta plana con vuelta catalana.' },
    FOTOS_PARCELA,
    { id: S.informe, label: 'Informe del arquitecto (cifras transmitidas)', detail: '16,33 × 5,22 m exteriores, 79,48 m² construidos, cubierta inclinada. El documento no se ha adjuntado: solo se usan las cifras citadas.' },
    { id: S.presupuesto, label: 'Presupuesto PAC26-0052 (dos páginas)', detail: 'Partidas de obra: forjado del altell de vigas de madera con tablero, cubierta plana de viguetas con revoltón, zuncho del ventanal y huecos adicionales. No se publica.' },
    { id: S.hip, label: 'Hipótesis de visualización', detail: 'Valor provisional para poder dibujar; no figura en los bocetos.' },
  ],
  readings: [
    { sourceId: S.planta, read: '«PLANTA BAIXA», escala «1 METRE»', interpreted: 'Planta baja.' },
    { sourceId: S.planta, read: '«3\'5 METRES» · «2\'5 M» · «3\'5 M» · «1\'20 M» · «5 METRES» bajo el lado inferior', interpreted: 'Cadena de cotas del frontal B. Total 15,70 m.' },
    { sourceId: S.planta, read: '«OBERTURA: 225 CM» y «OBERTURA 7 M» en el lado superior', interpreted: 'Huecos de 2,25 m y 7 m en el frontal A.' },
    { sourceId: S.planta, read: 'Línea paralela al lateral izquierdo con marcas', interpreted: 'Armario empotrado (propiedad).' },
    { sourceId: S.planta, read: 'Rectángulo con dos almohadas y embozo', interpreted: 'Cama de ≈1,60 × 2,00 con el cabecero contra el frontal B.' },
    { sourceId: S.planta, read: 'Línea paralela al frontal A con un arco de puerta junto a la escalera', interpreted: 'Pasillo; el arco es la entrada al baño (propiedad).' },
    { sourceId: S.planta, read: 'Rectángulo junto a la línea del pasillo (≈1,40 × 0,65)', interpreted: 'Armario que se abre desde el pasillo (propiedad); eliminado después por la propiedad.' },
    { sourceId: S.planta, read: 'Rectángulo de ≈0,75 × 1,00, otro junto al frontal B y marcas «×» en el tramo de 2,5 m', interpreted: 'Baño: ducha (dos duchas, una delante de la otra), inodoro y lavabo; las «×» son puntos de agua (propiedad).' },
    { sourceId: S.planta, read: 'Escalera con 13 peldaños y un triángulo junto al lado inferior', interpreted: 'Escalera en L que sube hacia el frontal B y gira al altell (propiedad).' },
    { sourceId: S.planta, read: 'Rectángulo largo junto al lado inferior con dos «×» y rectángulo grande en el centro', interpreted: 'Cocina junto a la escalera con isla central (propiedad).' },
    { sourceId: S.planta, read: 'Línea en U desde la jamba de la puerta y círculo junto al lado superior', interpreted: 'Sofá en L y estufa (propiedad).' },
    { sourceId: S.fa, read: '«FRONTAL A.», «7 metres», «2,25 m» (dos), «6\'20 METRES», bordes en zigzag', interpreted: 'Altura 6,20 m; huecos alineados. El zigzag se ignora (propiedad).' },
    { sourceId: S.prop, read: '«El espesor de 0,6 sí, el resto no»', interpreted: 'El muro de 0,60 m del frontal B es el existente y se conserva; los demás muros existentes no se conservan con 0,30 m.' },
    { sourceId: S.fb, read: '«FRONTAL B», «70 cm», «120 cm»', interpreted: 'Puerta de entrada de 1,20 m y puerta de 70 cm en el baño.' },
    { sourceId: S.altell, read: '«ALTELL», contorno, hueco superior izquierdo, escalera; marcas solo en la mitad izquierda', interpreted: 'Altell sobre dormitorio y baño; la mitad derecha es doble altura (propiedad).' },
  ],
  discrepancies: [
    'Medidas: el informe da 16,33 × 5,22 m exteriores; el modelo anterior usaba 15,70 × 5,00 m (cadena del boceto como exterior y «5 de ancho»). Se adopta el informe y la cadena pasa a ser interior.',
    'Superficie: 79,48 m² construidos del informe frente a 85,24 m² del rectángulo de 16,33 × 5,22 m. Las fotos de dron sugieren además que el volumen principal actual es más profundo que los anexos: pendiente de contrastar.',
    'Cubierta: plana (propiedad y presupuesto, viguetas con revoltón) frente a inclinada de panel sándwich (informe).',
    'Forjado del altell: el presupuesto lo describe con vigas de madera y tablero atornillado; el techo confirmado de la planta baja es de vigas color cemento con volta: hay que decidir si el altell lleva otro sistema.',
    'Ventanal: «7 m» en los bocetos frente a 9 m solicitados; el presupuesto ya incluye un zuncho 40 × 70.',
    'Posición del hueco de 2,25 m: planta ≈1,25–3,50 m, alzado A ≈1,45–3,85 m y altell ≈1,55–3,95 m. Se usa la media (1,40–3,65 m).',
    'El altell se indicó primero a 2,60 m; con 2,50 m libres y forjado de 0,30 m pasa a 2,80 m.',
    'El alzado B dibuja la puerta de 70 cm de ≈2,9 m de alto, también bajo el altell. Se toma 2,20 m.',
    'Los anchos de los huecos de los alzados no están a escala. Se usan las cotas escritas.',
  ],
  questions: [
    'Superficie construida de 79,48 m²: ¿qué parte del rectángulo de 16,33 × 5,22 m excluye el informe?',
  ],
  // norte en sentido horario desde el frontal A: eje del edificio en el Catastro (≈20°; la brújula de Mapas de Apple daba ≈22°)
  northDeg: Math.round(NORTE_CATASTRO),
  situacion: SITUACION,
  // propuesta de la propiedad (18/10/2026, boceto del alzado): la zona del comedor se ve muy alta y se baja;
  // la parte alta del interior queda a 4 m del suelo (cara inferior de la cubierta, clave de la volta)
  lighting: LIGHTING,
  plantaCompleta: PLANTA_COMPLETA,
  plantaPasarela: PLANTA_PASARELA,
  plantaCentral: PLANTA_CENTRAL,
  plantaCaracol: PLANTA_CARACOL,
  escalonComedor: { x: 10.4, libre: 4.0, top: r2(PB_EL + 4.0 + 0.25), note: 'Descartado (propiedad, 28/10/2026): «al final el techo lo puedes hacer todo plano a 6 m»; queda como variante. Boceto de la propiedad: volumen alto de 6 m (altell, baño, escalera y cocina) y zona de comedor y salón más baja. La propiedad fija la parte alta del interior de esa zona a 4,00 m sobre el suelo interior (clave de la volta, cara inferior de la cubierta; ≈3,90 m bajo las vigas). Con el suelo interior a +0,36 y la cubierta de 0,25 m, los muros coronan a ≈4,61 m sobre el terreno (más el peto si se elige el remate ibicenco). Posición del escalón (≈10,4 m desde el extremo del dormitorio) medida sobre el boceto: pendiente de fijar. Sin cálculo de estructura ni de impermeabilización del encuentro.' },
  facades: { A: 'Frontal A', B: 'Frontal B', izquierdo: 'Lateral izquierdo', derecho: 'Lateral derecho' },
  notices: ['Geometría de los bocetos fotografiados y de las respuestas de la propiedad. Revisa las preguntas en «Medidas y documentación».'],
};

/**
 * Lo indicado por la propiedad pasa de «documentado» a «confirmado» (se distingue de lo que solo
 * está escrito en un boceto). No cambia ningún valor.
 */
function confirmByOwner(p: ProjectData): ProjectData {
  const c = <T extends { status: DataStatus; sourceId?: string }>(x: T): T => (x.sourceId === S.prop && x.status === 'documentado' ? { ...x, status: 'confirmado' } : x);
  return {
    ...p,
    levels: p.levels.map((l) => (l.id === 'altell' ? { ...l, elevationStatus: 'confirmado' } : l)),
    walls: p.walls.map(c),
    openings: p.openings.map((o) => {
      const x = c(o);
      return x.system && x.sourceId === S.prop && x.system.status === 'documentado' ? { ...x, system: { ...x.system, status: 'confirmado' } } : x;
    }),
    rooms: p.rooms.map(c),
    slabs: p.slabs.map(c),
    stairs: p.stairs.map((st) => ({ ...st, upStatus: st.upStatus === 'documentado' ? 'confirmado' : st.upStatus })),
    railings: p.railings?.map(c),
    measures: p.measures.map(c),
    furniture: p.furniture.map((f) => (f.status === 'documentado' && /propiedad/.test(f.note ?? '') ? { ...f, status: 'confirmado' } : f)),
  };
}

export const VINALLOP: ProjectData = confirmByOwner(PROJECT);
