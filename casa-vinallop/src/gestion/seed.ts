/**
 * Datos precargados de gestión: decisiones de la propiedad, fases propuestas y el presupuesto
 * PAC26-0052 tal como figura en el documento (oferta recibida, no aceptada ni pagada).
 *
 * Fechas, responsables, proveedores e importes que no constan quedan vacíos (pendientes).
 * No se incluyen datos de contacto del proveedor ni datos personales del cliente.
 */
import type { Capitulo, Decision, EntregaCuenta, Fase, GestionData, Oferta, Partida, Seguimiento, Cargo } from './types';

// ---------------------------------------------------------------- decisiones

const dec = (id: string, elemento: string, estancia: string, opcion: string, alternativas: string, estado: Decision['estado'], notas = ''): Decision =>
  ({ id, elemento, estancia, opcion, alternativas, estado, fecha: '', notas });

/** Decisión sobre la fosa existente (también se incorpora a los datos ya guardados). */
export const DECISION_FOSA = (): Decision => dec('d-fosa-pluviales', 'Fosa séptica existente (bajo el baño actual)', 'Cuarto técnico / exterior',
  'Recuperarla como aljibe de agua de lluvia para riego y jardín, con el registro, la bomba y el filtro en el cuarto técnico',
  'Anularla (vaciar, limpiar y rellenar con grava compactada) y recoger la lluvia en un depósito exterior o llevar las bajantes al jardín', 'elegido por propiedad',
  'Propuesta de la propiedad (14/10/2026). Depende de la inspección: posición, medidas, capacidad, estado y estanqueidad, y de poder sacar el registro al cuarto técnico. El suelo de la casa sobre la fosa necesita losa calculada por el técnico. Si ahora recibe las aguas del baño, el baño nuevo necesita otra salida (fosa nueva PAC-09, 3.200 €, no seleccionada). Consultar el trámite para anular o cambiar el uso de la fosa. Agua solo para riego (no potable).');

/** Puerta de la finca (también se incorpora a los datos ya guardados). */
export const DECISION_PUERTA_FINCA = (): Decision => dec('d-puerta-finca', 'Puerta de la entrada de la finca', 'Exterior · entrada de la finca',
  'Barrera tradicional de dos hojas de madera de acebuche con largueros ondulados y tornapunta en diagonal, entre dos pilares de piedra (marès) y con pared seca a los lados',
  '', 'elegido por propiedad',
  'Referencia aportada por la propiedad (16/10/2026). Hueco de 4,70 m: dos hojas de ≈2,35 m. Pendiente: carpintero, madera, herrajes y cerradura, cimentación de los pilares y presupuesto. Dibujada en el modelo en la entrada de la finca.');

/** Comprobaciones previas de la fosa (fase 2). */
export const TAREAS_FOSA: [string, string][] = [
  ['t-fosa-1', 'Localizar la fosa existente bajo el baño actual y medirla (planta, profundidad y capacidad)'],
  ['t-fosa-2', 'Vaciarla con gestor autorizado, limpiarla, desinfectarla y comprobar su estado y estanqueidad'],
  ['t-fosa-3', 'Decidir: aljibe de pluviales con registro en el cuarto técnico, o anularla'],
  ['t-fosa-4', 'Resolver la salida de aguas residuales del baño nuevo (fosa nueva u otra solución autorizada)'],
];

function decisiones(): Decision[] {
  return [
    dec('d-vigas', 'Techo · vigas', 'Interior', 'Vigas vistas color cemento, gris natural mate', '', 'elegido por propiedad'),
    dec('d-volta', 'Techo · volta catalana', 'Interior', 'Volta catalana color terracota entre vigas', '', 'elegido por propiedad'),
    dec('d-cubierta', 'Cubierta exterior', 'Exterior', 'Apariencia de cubierta plana ibicenca con remate blanco', 'Cubierta inclinada del informe (panel sándwich)', 'pendiente de arquitecto',
      'El presupuesto PAC26-0052 propone cubierta plana de hormigón y revoltón; el informe, inclinada: discrepancia a coordinar.'),
    dec('d-ventanal', 'Ventanal fachada A', 'Fachada A', 'Abertura de 9 m (solicitada; presupuestada con zuncho 40×70 cm)', '7 m según bocetos', 'pendiente de arquitecto'),
    dec('d-duchas', 'Baño', 'Baño', 'Dos duchas enfrentadas (rociadores en paredes opuestas, mandos independientes)', '', 'elegido por propiedad'),
    dec('d-separacion', 'Separación de ducha', 'Baño', '', 'Celosía A (patrón fino) / Celosía B (huecos cuadrados) + vidrio fijo y cortina (propuesta)', 'por comparar'),
    dec('d-lamparas', 'Lámparas interiores', 'Interior', '', 'A (barro) / B (terracota clara); ubicación sobre la isla o sobre la mesa', 'por comparar'),
    dec('d-solera', 'Solera exterior', 'Exterior', 'Solera continua de cemento en L: frontal A (cristalera, con porche) de punta a punta y lateral del algarrobo; sin solera en la entrada (frontal B). Fondos propuestos 3,40 m / 4 m', '', 'elegido por propiedad'),
    dec('d-comedor-ext', 'Comedor exterior', 'Exterior', 'Mesa circular de tablero mineral grueso con pie cilíndrico y lámpara metálica oscura de cúpula bajo el algarrobo', '', 'elegido por propiedad'),
    dec('d-puerta', 'Puerta de entrada', 'Entrada', 'Tablones verticales de madera natural en hueco profundo', '', 'por comparar', 'Marcos verde-gris claro confirmados anteriormente por la propiedad.'),
    dec('d-saliente', 'Volumen saliente de entrada', 'Entrada', '', '', 'por comparar'),
    dec('d-planta', 'Planta decorativa del comedor', 'Comedor', 'Eliminada a petición de la propiedad', '', 'elegido por propiedad'),
    dec('d-aberturas', 'Aberturas adicionales (variantes)', 'Varias', '',
      'Acceso acristalado al comedor exterior; ventana de ventilación cruzada; ventana y contraventana en dormitorio; ventana alta en baño + extracción; abertura alta en altillo', 'por comparar'),
    DECISION_FOSA(),
    DECISION_PUERTA_FINCA(),
  ];
}

// ---------------------------------------------------------------- presupuesto

export const CAP = {
  honorarios: 'cap-honorarios',
  amianto: 'cap-amianto',
  demoliciones: 'cap-demoliciones',
  estructura: 'cap-estructura',
  cubierta: 'cap-cubierta',
  fachadas: 'cap-fachadas',
  electricidad: 'cap-electricidad',
  agua: 'cap-agua',
  bano: 'cap-bano',
  cocina: 'cap-cocina',
  pavimentos: 'cap-pavimentos',
  mobiliario: 'cap-mobiliario',
  exterior: 'cap-exterior',
  reserva: 'cap-reserva',
} as const;

function capitulos(): Capitulo[] {
  return [
    { id: CAP.honorarios, nombre: 'Honorarios técnicos y tramitación' },
    { id: CAP.amianto, nombre: 'Comprobaciones y gestión de fibrocemento/amianto' },
    { id: CAP.demoliciones, nombre: 'Demoliciones, protecciones y residuos' },
    { id: CAP.estructura, nombre: 'Consolidación y estructura' },
    { id: CAP.cubierta, nombre: 'Cubierta, aislamiento e impermeabilización' },
    { id: CAP.fachadas, nombre: 'Fachadas y carpinterías' },
    { id: CAP.electricidad, nombre: 'Electricidad, iluminación, domótica, seguridad y audio' },
    { id: CAP.agua, nombre: 'Agua, saneamiento y ventilación' },
    { id: CAP.bano, nombre: 'Baño y dos duchas' },
    { id: CAP.cocina, nombre: 'Cocina e isla' },
    { id: CAP.pavimentos, nombre: 'Pavimentos, revestimientos y pintura' },
    { id: CAP.mobiliario, nombre: 'Mobiliario y equipamiento' },
    { id: CAP.exterior, nombre: 'Solera en L, drenaje y comedor exterior' },
    { id: CAP.reserva, nombre: 'Reserva para imprevistos', reserva: true },
  ];
}

export const PAC_REF = 'PAC26-0052';
export const PAC_PROVEEDOR = 'Aconseguit Angamar S.L.';
export const PAC_FECHA = '2026-05-26';
export const FASE_PAC = 'f-pac26';
export const FASE_PENDIENTE = 'f-pendiente';
export const SOLERA_CODIGO = 'SOL-01';
export const DEP_CODIGO = 'DEP-01';
export const DEP_REF = 'PN20260783';
export const DEP_PROVEEDOR = 'Hidroserver Ingeniería y Tratamientos del Agua S.L.';
export const DEP_FECHA = '2026-10-13';
export const DEP_DOCUMENTO = { id: 'doc-pn20260783', titulo: `Presupuesto ${DEP_REF} · depósito de agua potable`, referencia: `${DEP_PROVEEDOR} · documento PDF de la propiedad`, fecha: DEP_FECHA, nota: 'Oferta recibida, no aceptada ni pagada.' };

const pac = (n: number, descripcion: string, capitulo: string, precio: number, fase: string, notas = ''): Partida => ({
  id: `p-pac-${String(n).padStart(2, '0')}`,
  codigo: `PAC-${String(n).padStart(2, '0')}`,
  descripcion, capitulo, fase,
  cantidad: 1, unidad: 'PA', precio,
  proveedor: PAC_PROVEEDOR, referencia: PAC_REF,
  contratado: null, extras: null, real: null, pagos: [],
  notas,
  origenPrecio: `Presupuesto ${PAC_REF} (importe sin descuento ni IVA)`,
  fechaPrecio: PAC_FECHA,
  condicion: 'oferta recibida',
  impuesto: 0,
  base: null,
  ...(fase === FASE_PENDIENTE ? { noSeleccionada: true } : {}),
});

/** Partidas añadidas por la propiedad después del presupuesto (también se incorporan a los datos ya guardados). */
// ---------------------------------------------------------------- fase 2 (propiedad, 22/10/2026)

export const FASE_2 = 'f-fase2';
export const FASE1_FIN = '2026-12-20';
const f2 = (n: number, descripcion: string, capitulo: string, precio: number | null, notas: string): Partida => ({
  id: `p-f2-${String(n).padStart(2, '0')}`, codigo: `F2-${String(n).padStart(2, '0')}`,
  descripcion, capitulo, fase: FASE_2,
  cantidad: 1, unidad: 'PA', precio,
  proveedor: '', referencia: '', contratado: null, extras: null, real: null, pagos: [],
  notas,
  origenPrecio: precio == null ? '' : 'Importe hablado, indicado por la propiedad (22/10/2026)', fechaPrecio: precio == null ? '' : '2026-10-22',
  condicion: 'estimación', impuesto: null, base: null,
});
/** Partidas de la fase 2 indicadas por la propiedad: solo lleva importe la caseta (8.000 €, IVA y proveedor sin indicar). */
export const FASE2_PARTIDAS = (): Partida[] => [
  f2(1, 'Caseta del cuarto técnico (cuarto de máquinas) con terraza del altell encima', CAP.estructura, 8000,
    'Importe hablado: 8.000 €. Sin oferta escrita: falta proveedor, alcance (cimentación, muros, cubierta-terraza, puertas, instalaciones interiores, cajón del generador…) y si el importe lleva IVA.'),
  { ...f2(2, 'Sanear la fosa séptica actual y transformarla en aljibe de pluviales (vaciado por gestor autorizado, limpieza, desinfección, prueba de estanqueidad, anular la entrada de aguas negras, registro, filtro, rebosadero y bomba)', CAP.agua, PEB_F202.precio,
    `${PEB_F202.notas} Antes: localizar y medir la fosa. Recibe la cadena de lluvia de la esquina del cuarto técnico. Agua no potable (riego y jardín).`),
    proveedor: PEB_PROVEEDOR, referencia: PEB_REF, origenPrecio: `Presupuesto ${PEB_REF} (importe sin IVA)`, fechaPrecio: PEB_FECHA, condicion: 'oferta recibida', impuesto: 0 },
  f2(3, 'Mini vinoteca en el hueco que hay en la cocina', CAP.cocina, null,
    'Sin valorar. Falta medir el hueco (planta y profundidad) y definir acabado, puerta y si lleva climatización.'),
];
export const FASE2_TAREAS: [string, string][] = [
  ['F2-01', 'Caseta del cuarto técnico: alcance, oferta escrita y obra'],
  ['F2-02', 'Fosa séptica: vaciar, sanear y convertir en aljibe de pluviales'],
  ['F2-03', 'Mini vinoteca en el hueco de la cocina'],
];
export const FASE2 = (): Fase => ({
  id: FASE_2, nombre: 'Fase 2 · Caseta técnica, aljibe de pluviales y vinoteca',
  descripcion: 'Segunda fase indicada por la propiedad (22/10/2026): caseta del cuarto técnico (8.000 €, importe hablado), sanear la fosa séptica actual y convertirla en aljibe de pluviales, y una mini vinoteca en el hueco de la cocina. Presupuesto PEB26-0001 (Ebrebuilding, 22/10/2026): fosa séptica nueva, recuperación de la fosa actual, escalera de hormigón y cimentación, muros y losa del porche.',
  tareas: [...FASE2_TAREAS, ...PEB_TAREAS].map(([codigo, texto], i) => ({ id: `${FASE_2}-t${i + 1}`, texto, hecha: false, partida: codigo })),
  dependencias: [FASE_PAC], requisitos: ['Fosa localizada, medida e inspeccionada antes de decidir el aljibe', 'Oferta escrita de la caseta con su alcance'],
  previstoInicio: '', previstoFin: '', realInicio: '', realFin: '', responsable: '', estado: 'sin empezar',
  documentos: [], observaciones: 'Empieza cuando termine la fase 1 (previsión de fin: 20/12/2026). Fechas sin fijar.', bloqueos: [], avisos: [], seguimiento: [],
});

// ---------------------------------------------------------------- presupuesto PEB26-0001 (fase 2)

export const PEB_REF = 'PEB26-0001';
/** Ebrebuilding es la misma empresa que Aconseguit Angamar (propiedad, 25/10/2026) */
export const PEB_PROVEEDOR_ANTES = 'Ebrebuilding S.C.C.L. (Santa Bàrbara, Tarragona)';
export const PEB_PROVEEDOR = PAC_PROVEEDOR;
export const PEB_FECHA = '2026-10-22';
const peb = (n: number, descripcion: string, capitulo: string, precio: number, notas = ''): Partida => ({
  id: `p-peb-${String(n).padStart(2, '0')}`, codigo: `PEB-${String(n).padStart(2, '0')}`,
  descripcion, capitulo, fase: FASE_2,
  cantidad: 1, unidad: 'PA', precio,
  proveedor: PEB_PROVEEDOR, referencia: PEB_REF, contratado: null, extras: null, real: null, pagos: [],
  notas: `Presupuesto ${PEB_REF}, línea ${n}.${notas ? ` ${notas}` : ''}`,
  origenPrecio: `Presupuesto ${PEB_REF} (importe sin IVA)`, fechaPrecio: PEB_FECHA,
  condicion: 'oferta recibida', impuesto: 0, base: null,
});
/** Partidas del presupuesto PEB26-0001 (la línea 3, fosa → aljibe, valora la partida F2-02 que ya existía). */
export const PEB_PARTIDAS = (): Partida[] => [
  peb(1, 'Hacer el hoyo y las zanjas para la fosa séptica nueva y los tubos de evacuación de aguas grises y negras', CAP.agua, 1300,
    'Fosa séptica nueva: la actual pasa a ser aljibe de pluviales. Ubicación de la fosa nueva sin definir.'),
  peb(2, 'Poner la fosa séptica nueva y los tubos de evacuación', CAP.agua, 3000,
    'Capacidad y modelo de la fosa no indicados en el presupuesto.'),
  peb(4, 'Escalera de hormigón armado, sin revestir, preparada para revestir de porcelánico, piedra o mármol', CAP.estructura, 3000,
    'Misma partida y mismo constructor que PAC-12 del presupuesto PAC26-0052 (no seleccionada, 3.000 €): esta la sustituye; PAC-12 queda como referencia y no se suma.'),
  peb(5, 'Zanjas y cimentación armada para los muros perimetrales de sobreelevación del porche', CAP.exterior, 1800,
    'Porche y solera elevada: comprobar qué parte de la solera en L (SOL-01, sin valorar) cubre.'),
  peb(6, 'Muros de la solera del porche', CAP.exterior, 1400),
  peb(7, 'Losa del porche', CAP.exterior, 1000),
];
export const PEB_F202 = { precio: 2400, notas: `Presupuesto ${PEB_REF}, línea 3: recuperación de la fosa séptica actual para convertirla en depósito de agua (2.400 € sin IVA). El presupuesto no detalla vaciado por gestor autorizado, desinfección, prueba de estanqueidad, registro, filtro, rebosadero ni bomba: aclarar el alcance.` };
/** Extras pactados con el constructor (WhatsApp, finales de octubre de 2026): sin IVA según la propiedad. */
export const EXTRAS_CODIGO = 'EXT-01';
/** extras: 26.000 € pactados − 3.000 € de la escalera + 5.000 € de XPS y aislamiento (propiedad, 30/11/2026) + 8.000 € de la segunda planta (propiedad, 17/12/2026) */
export const EXTRAS_IMPORTE = 26000 - 3000 + 5000 + 8000;
export const EXTRAS_PARTIDAS = (): Partida[] => [{
  id: 'p-ext-01', codigo: EXTRAS_CODIGO,
  descripcion: 'Extras pactados: derribo de las paredes actuales, cimentación y muros nuevos de bloque en toda la casa, ampliación de 30 cm por el frontal A, caseta del cuarto técnico, porche elevado a 3 cm del suelo de la casa (≈185–200 m²), XPS y aislamiento (en lugar de la escalera de hormigón) y segunda planta',
  capitulo: CAP.estructura, fase: FASE_PAC,
  cantidad: 1, unidad: 'PA', precio: EXTRAS_IMPORTE,
  proveedor: PAC_PROVEEDOR, referencia: 'Acuerdo por WhatsApp', contratado: EXTRAS_IMPORTE, extras: DESVIACION_CIMENTACION.importe, real: null, pagos: [],
  notas: 'Pactado por mensaje con el constructor: «Pactats 26.000 euros extres». Cambio de la propiedad (30/11/2026): se quita la escalera de hormigón (3.000 €) y se añaden 5.000 € de XPS y aislamiento → 28.000 €. Ampliación de la propiedad (17/12/2026): +8.000 € para hacer una segunda planta, toda la planta de arriba sin la escalera → 36.000 €. Según su último mensaje quedan 28.000 € de lo pactado + 26.000 € de extras = 54.000 €, todo sin IVA (indicado por la propiedad). Pendiente de aclarar: si los 4.000 € que el constructor añadió al porche al pasar la solera a 6 m están dentro de los 26.000 €; si el muro nuevo lleva pilares y zuncho intermedio; quién calcula el cimiento de 30 × 40 cm. Sustituye a la escalera y al porche del PEB26-0001 (PEB-04 a PEB-07), a la caseta F2-01 y a la solera SOL-01.',
  origenPrecio: 'Acuerdo con el constructor por mensaje (sin IVA)', fechaPrecio: '2026-10-29',
  condicion: 'contratado', impuesto: 0, base: null,
}];

/** Presupuesto PEB26-0005 (31/10/2026): las líneas 1–3 repiten PEB-01, PEB-02 y F2-02 del PEB26-0001 con el mismo precio. */
export const PEB5_REF = 'PEB26-0005';
export const PEB5_FECHA = '2026-10-31';
const peb5 = (n: number, descripcion: string, capitulo: string, precio: number, notas = ''): Partida => ({
  id: `p-peb5-${String(n).padStart(2, '0')}`, codigo: `PEB5-${String(n).padStart(2, '0')}`,
  descripcion, capitulo, fase: FASE_2,
  cantidad: 1, unidad: 'PA', precio,
  proveedor: PAC_PROVEEDOR, referencia: PEB5_REF, contratado: null, extras: null, real: null, pagos: [],
  notas: `Presupuesto ${PEB5_REF}, línea ${n}.${notas ? ` ${notas}` : ''}`,
  origenPrecio: `Presupuesto ${PEB5_REF} (importe sin IVA)`, fechaPrecio: PEB5_FECHA,
  condicion: 'oferta recibida', impuesto: 0, base: null,
});
export const PEB5_PARTIDAS = (): Partida[] => [
  peb5(4, 'Instalación eléctrica: 38 enchufes, 30 puntos de luz, 20 interruptores, cuadro a normativa con toma de tierra, colocación de lámparas y alimentación de la bomba', CAP.electricidad, 5500, 'Mecanismos y lámparas los aporta la propiedad. No incluye el LED de las vigas ni la iluminación del jardín y el camino.'),
  peb5(5, 'Instalación de agua fría y caliente y desagües: termo, bomba de presión, duchas del baño, del cuarto técnico y bajo el olivo, cocina, lavabo, lavadora y lavavajillas; montaje de sanitarios', CAP.agua, 4500, 'Termo, bomba, grifería, sanitarios, mueble de lavabo, plato y mampara los aporta la propiedad.'),
  peb5(6, 'Microcemento en el suelo interior (120 m²)', CAP.pavimentos, 2800, '≈23 €/m², muy por debajo del mercado: confirmar capas, malla, imprimación y sellador.'),
  peb5(7, 'Microcemento en el suelo exterior (180–200 m²)', CAP.exterior, 4000, '≈21 €/m²: confirmar que es un sistema para exterior (antideslizante, resistente al sol) y con juntas.'),
  peb5(8, 'Microcemento en las paredes de la cocina (20 m²)', CAP.cocina, 600),
  peb5(9, 'Microcemento en las paredes del baño y de la ducha del cuarto técnico (máximo 30 m²)', CAP.bano, 800, 'Confirmar la impermeabilización de las duchas bajo el microcemento.'),
  peb5(10, 'Tabiques de obra de la planta baja: pasillo, dormitorio y baño', CAP.estructura, 1100),
  peb5(11, 'Tres premarcos para puertas interiores abatibles', CAP.mobiliario, 200),
  peb5(12, 'Trasdosado con aislamiento de lana de roca en todos los muros perimetrales interiores (salvo el cuarto técnico)', CAP.fachadas, 6500, 'Confirmar grosor de la lana y tipo de trasdosado (si es de placa de yeso, encima no va mortero de cal).'),
  peb5(13, 'Mortero de cal o monocapa interior, del color que elija la propiedad (salvo el cuarto técnico)', CAP.fachadas, 6600),
  peb5(14, 'Monocapa exterior con malla e impermeable en toda la fachada, del color que elija la propiedad', CAP.fachadas, 8000, 'No incluye los muretes de contención del porche.'),
  peb5(15, 'Colocación de tres puertas interiores (las aporta la propiedad)', CAP.mobiliario, 500),
  peb5(16, 'Colocación de la piedra de remate en el muro de la terraza sobre el cuarto técnico (la aporta la propiedad)', CAP.fachadas, 500),
  peb5(17, 'Colocación de la piedra de remate en los muros del terrado (la aporta la propiedad)', CAP.cubierta, 900),
  peb5(18, 'Colocación de las piedras de remate de las ventanas (las aporta la propiedad)', CAP.fachadas, 600),
  peb5(19, 'Tres bajantes de pluviales: dos en el terrado y una en la terraza', CAP.cubierta, 600, 'El presupuesto las saca al campo desde el muro del porche: pedir que vayan al aljibe.'),
];
export const PEB5_DOCUMENTO = { id: 'doc-peb26-0005', titulo: `Presupuesto ${PEB5_REF}`, referencia: `${PAC_PROVEEDOR} · documento PDF de la propiedad`, fecha: PEB5_FECHA, nota: 'Oferta recibida. El documento aplica IVA del 21 % (60.984 €); según la propiedad, todo va sin IVA (50.400 €).' };
export const OFERTA_PEB5 = (): Oferta => ({
  id: 'o-peb26-0005', proveedor: PAC_PROVEEDOR, referencia: PEB5_REF, fecha: PEB5_FECHA,
  alcance: 'Fosa nueva y recuperación de la actual, electricidad, agua, microcemento interior y exterior, tabiques, trasdosado con lana de roca, morteros interior y exterior, colocación de puertas, remates y bajantes (19 líneas).',
  partidas: ['PEB-01', 'PEB-02', 'F2-02', ...PEB5_PARTIDAS().map((p) => p.codigo)],
  importeBase: null, descuentoPct: null, ajuste: null, ajusteNota: '', impuestoPct: 0, estado: 'recibida',
  documentos: [`Presupuesto ${PEB5_REF} (31/10/2026)`],
  notas: 'Base 50.400 €. El documento suma IVA del 21 % (60.984 €); según la propiedad, todo sin IVA. Las líneas 1–3 son las mismas que PEB-01, PEB-02 y F2-02 del PEB26-0001 (mismo precio): no se duplican.',
  totalesImpresos: { subtotal: 50400, descuento: null, base: 50400, impuestos: 10584, total: 60984, nota: 'Totales impresos en el presupuesto (con IVA del 21 %).' },
  condiciones: '',
  avisos: [
    'Microcemento a 20–30 €/m², muy por debajo del mercado (50–70 €/m²): confirmar el sistema.',
    'No incluye ventilación, impermeabilización de duchas, andamio ni el material que aporta la propiedad.',
  ],
});
/** Partidas sustituidas por los extras pactados: quedan como no seleccionadas para no contarlas dos veces. */
export const SUSTITUIDAS_POR_EXTRAS = ['PEB-04', 'PEB-05', 'PEB-06', 'PEB-07', 'F2-01', 'SOL-01'];
export const NOTA_SUSTITUIDA = 'Sustituida por los extras pactados (EXT-01, 26.000 €): no se cuenta para no pagarla dos veces.';
export const sustituir = (p: Partida): Partida => (SUSTITUIDAS_POR_EXTRAS.includes(p.codigo) && !p.noSeleccionada
  ? { ...p, noSeleccionada: true, notas: `${NOTA_SUSTITUIDA} ${p.notas}`.trim() } : p);

export const PEB_TAREAS: [string, string][] = [
  ['PEB-01', 'Fosa séptica nueva: hoyo y zanjas de evacuación'],
  ['PEB-02', 'Colocar la fosa séptica nueva y los tubos'],
  ['PEB-04', 'Escalera de hormigón armado al altell'],
  ['PEB-05', 'Porche: zanjas y cimentación de los muros perimetrales'],
  ['PEB-06', 'Porche: muros de la solera'],
  ['PEB-07', 'Porche: losa'],
];
export const PEB_DOCUMENTO = { id: 'doc-peb26-0001', titulo: `Presupuesto ${PEB_REF} · fase 2`, referencia: `${PEB_PROVEEDOR} (con el nombre Ebrebuilding S.C.C.L.) · documento PDF de la propiedad`, fecha: PEB_FECHA, nota: 'Oferta recibida, no aceptada ni pagada.' };
export const OFERTA_PEB = (): Oferta => ({
  id: 'o-peb26-0001', proveedor: PEB_PROVEEDOR, referencia: PEB_REF, fecha: PEB_FECHA,
  alcance: 'Fase 2: fosa séptica nueva con sus zanjas y tubos, recuperación de la fosa actual como depósito de agua, escalera de hormigón y cimentación, muros y losa del porche (7 líneas).',
  partidas: ['PEB-01', 'PEB-02', 'F2-02', 'PEB-04', 'PEB-05', 'PEB-06', 'PEB-07'],
  importeBase: null, descuentoPct: null, ajuste: null, ajusteNota: '', impuestoPct: 0, estado: 'recibida',
  documentos: [`Presupuesto ${PEB_REF} (Ebrebuilding S.C.C.L., la misma empresa que ${PEB_PROVEEDOR}, 22/10/2026)`],
  notas: 'Oferta recibida: no aceptada ni pagada. Base 13.900 €. El documento suma IVA del 21 % (16.819 €), pero los pagos se hacen desde el extranjero, sin IVA.',
  totalesImpresos: { subtotal: 13900, descuento: null, base: 13900, impuestos: 2919, total: 16819, nota: 'Totales impresos en el presupuesto.' },
  condiciones: '',
  avisos: [
    'No incluye la caseta del cuarto técnico (F2-01, 8.000 € hablados) ni la mini vinoteca (F2-03).',
    'La recuperación de la fosa actual no detalla vaciado por gestor autorizado, desinfección, prueba de estanqueidad, filtro, rebosadero ni bomba.',
  ],
});

export const ADDED_PARTIDAS = (): Partida[] => [
  {
    id: 'p-pac-04-1', codigo: 'PAC-04.1',
    descripcion: 'Ampliación de la partida de alzado de muros: recrecido de muros hasta 6,00 m',
    capitulo: CAP.estructura, fase: FASE_PAC,
    cantidad: 1, unidad: 'PA', precio: 2000,
    proveedor: PAC_PROVEEDOR, referencia: '', contratado: null, extras: null, real: null, pagos: [],
    notas: 'Se suma a PAC-04 (recrecido de muros, 4.500 €): +2.000 € para llegar a los 6,00 m de altura (indicación de la propiedad). El alzado de la casa de 36 cm va aparte, en PAC-11 (2.500 €). Importe sin IVA como el resto del presupuesto; pendiente de confirmación escrita del constructor.',
    origenPrecio: 'Indicación de la propiedad (10/10/2026)', fechaPrecio: '2026-10-10',
    condicion: 'estimación', impuesto: 0, base: null,
  },
  {
    id: 'p-zanja-pozo', codigo: 'ZAN-01',
    descripcion: 'Zanja y tubo para agua y electricidad desde el pozo y la caja eléctrica',
    capitulo: CAP.agua, fase: FASE_PAC,
    cantidad: 1, unidad: 'PA', precio: 3500,
    proveedor: '', referencia: '', contratado: null, extras: null, real: null, pagos: [],
    notas: 'Presupuesto pasado a la propiedad: 3.500 €. Incluye agua y electricidad (se anota en el capítulo de agua). Proveedor y si el importe lleva IVA, sin indicar: a completar.',
    origenPrecio: 'Presupuesto recibido por la propiedad (10/10/2026)', fechaPrecio: '2026-10-10',
    condicion: 'oferta recibida', impuesto: 0, base: null,
  },
  {
    id: 'p-deposito-agua', codigo: DEP_CODIGO,
    descripcion: 'Depósito horizontal para enterrar DE12000 para agua potable: 12.000 l, Ø 2,45 × 2,94 m, poliéster con fibra de vidrio y resina alimentaria, boca de hombre de 600 mm con «T» de venteo; portes a Tarragona incluidos',
    capitulo: CAP.agua, fase: FASE_PAC,
    cantidad: 1, unidad: 'ud', precio: 2282,
    proveedor: DEP_PROVEEDOR, referencia: DEP_REF, contratado: null, extras: null, real: null, pagos: [],
    notas: 'Solo suministro (depósito y portes). No incluye: descarga (es a pie de transporte: grúa o medios de descarga a cargo de la obra), excavación, cama o losa de apoyo, relleno, colocación, conexiones, bomba ni tratamiento del agua: costes pendientes de valorar. Pago: 50 % al confirmar el pedido y 50 % a la entrega. Garantía de 2 años por defectos de fabricación (no cubre una colocación incorrecta). Distinto de PAC-10 (cisterna de obra de 15 m³ para pluviales, no seleccionada).',
    origenPrecio: `Presupuesto ${DEP_REF} (importe sin IVA)`, fechaPrecio: DEP_FECHA,
    condicion: 'oferta recibida', impuesto: 0, base: null,
  },
];

/** Oferta del depósito de agua potable (también se incorpora a los datos ya guardados). */
export const OFERTA_DEPOSITO = (): Oferta => ({
  id: 'o-pn20260783',
  proveedor: DEP_PROVEEDOR,
  referencia: DEP_REF,
  fecha: DEP_FECHA,
  alcance: 'Suministro de un depósito horizontal para enterrar DE12000 (12.000 l) para agua potable, con portes a Tarragona incluidos.',
  partidas: [DEP_CODIGO],
  importeBase: null,
  descuentoPct: null,
  ajuste: null,
  ajusteNota: '',
  impuestoPct: 0,
  estado: 'recibida',
  documentos: [`Presupuesto ${DEP_REF} (${DEP_PROVEEDOR}, 13/10/2026) con hoja técnica del DE12000`],
  notas: 'Oferta recibida: no aceptada ni pagada. Plazo de suministro a convenir.',
  totalesImpresos: null,
  condiciones: 'Forma de pago: transferencia del 50 % a la confirmación del pedido y el 50 % restante a la entrega del equipo. Plazo de suministro: a convenir. Descarga de la mercancía: a pie de transporte. Garantía de dos años por defectos de fabricación, que no cubre una colocación incorrecta del depósito. Documentación: declaración de conformidad CE, ficha técnica, certificado de responsabilidad civil y registro sanitario.',
  avisos: [
    'Solo suministro: excavación, descarga con grúa, colocación, relleno, conexiones y bomba no están incluidos.',
    'La garantía no cubre una colocación incorrecta: enterrar siguiendo las instrucciones del fabricante.',
  ],
});

/**
 * Presupuesto 056/026 del electricista (30/10/2026): acometida eléctrica desde la entrada de la finca hasta la casa.
 * Se registran solo los datos de la oferta; NIF, dirección y cuenta bancaria del documento no se guardan.
 */
export const ELE_CODIGO = 'ELE-01';
export const ELE_REF = '056/026';
export const ELE_PROVEEDOR = 'Montsià Elèctric (Xavier Armesto Vendrell)';
export const ELE_FECHA = '2026-10-30';
/** importe negociado con el electricista (propiedad, 20/12/2026), sin IVA; la oferta 056/026 era de 8.643 € */
export const ELE_NEGOCIADO = 5989;
export const ELE_DOCUMENTO = { id: 'doc-ele-056-026', titulo: `Presupuesto ${ELE_REF} · acometida eléctrica`, referencia: `${ELE_PROVEEDOR} · documento Word de la propiedad`, fecha: ELE_FECHA, nota: 'Oferta de 8.643 €; la propiedad la negocia por 5.989 € (20/12/2026), sin pagos registrados. El documento indica «IVA 21 % no incluido»; según la propiedad, todo va sin IVA.' };
/** Primera factura del electricista según la propiedad (20/12/2026). Solo los importes; NIF, direcciones y cuenta bancaria no se guardan. */
export const ELE_FACTURA_1 = {
  id: 'doc-ele-fact-021-026', titulo: 'Factura 021/026 · electricista (primera factura de la acometida)', referencia: `${ELE_PROVEEDOR} · documento Word de la propiedad`, fecha: '2026-11-09',
  nota: 'Indicada por la propiedad (20/12/2026) como la primera factura de la acometida eléctrica (ELE-01). Base 3.365 € + IVA 21 % (706,65 €) = 4.071,65 €; aquí cuenta la base, sin IVA, como el resto de la obra. No cuadra con lo pactado: el 60 % de 5.989 € son 3.593,40 € (228,40 € más que la base facturada); la factura es del 09/11/2026, anterior a la negociación; va a nombre de una empresa de Sabadell y el concepto es «mantenimiento eléctrico en la nave» de Sabadell, no la obra. Revisar con el gestor y con el electricista. Pagada con IVA, 4.071,65 € (indicado por la propiedad el 31/12/2026; fecha del pago sin indicar); los 706,65 € de IVA son un coste añadido.',
};
/** Pago de la factura 021/026 (propiedad, 31/12/2026): cuenta la base, sin IVA; fecha del pago sin indicar. */
export const PAGO_ELE_1 = { id: 'pg-ele-fact-021-026', fecha: '', importe: 3365, nota: 'Factura 021/026 pagada con IVA, 4.071,65 € (indicado por la propiedad el 31/12/2026; fecha del pago sin indicar). Cuenta la base, 3.365 €, como el resto de la obra (sin IVA); los 706,65 € de IVA son un coste añadido que no reduce lo que queda por pagar: confirmar con el gestor si se pueden deducir.' };
export const ELE_PARTIDAS = (): Partida[] => [{
  id: 'p-acometida-electrica', codigo: ELE_CODIGO,
  descripcion: 'Acometida eléctrica desde la entrada de la finca (armario del contador) hasta el cuadro general de la casa: tubo de 63 mm enterrado en zanja con cinta de señalización, cable fase y neutro de 25 mm² libre de halógenos (hasta 120 m, para 8 kW), poste galvanizado de 4" con tubo de 40 mm desde el punto de conexión aérea, tierra del neutro en la caja, caja CPM monofásica, puerta metálica homologada, cuadro de 16 módulos con protección contra sobretensiones permanentes y transitorias y diferencial 2P 40 A/30 mA, comprobación y legalización',
  capitulo: CAP.electricidad, fase: FASE_PAC,
  cantidad: 1, unidad: 'PA', precio: ELE_NEGOCIADO,
  proveedor: ELE_PROVEEDOR, referencia: ELE_REF, contratado: ELE_NEGOCIADO, extras: null, real: null, pagos: [{ ...PAGO_ELE_1 }],
  notas: 'No incluye: la zanja (la acometida va «a través de rassa»: ¿es la de ZAN-01?), la caseta de obra del contador ni la colocación del poste (las hace la constructora), la instalación interior de la casa ni nada que no esté descrito. Presupuesto negociado por la propiedad (20/12/2026): 5.989 € sin IVA, en lugar de los 8.643 € de la oferta (−2.654 €). La propiedad confirma (20/12/2026) que se mantiene todo igual que en el documento: mismo alcance y misma forma de pago, 60 % al aceptar (3.593,40 €) y 40 % al final de la obra (2.395,60 €). Primera factura (021/026, 09/11/2026): base 3.365 € + IVA, a nombre de una empresa y con otro concepto; no cuadra con el 60 % (3.593,40 €): ver el documento. Pagada con IVA, 4.071,65 € (propiedad, 31/12/2026): cuentan los 3.365 € de base y los 706,65 € de IVA son un coste añadido; quedan 2.624 € de lo negociado. A aclarar con el electricista: caída de tensión con 25 mm² en 120 m a 8 kW, conductor de protección de la derivación y toma de tierra de la casa.',
  origenPrecio: `Presupuesto ${ELE_REF} negociado con el electricista (sin IVA)`, fechaPrecio: '2026-12-20',
  condicion: 'contratado', impuesto: 0, base: null,
}];
export const OFERTA_ELE = (): Oferta => ({
  id: 'o-ele-056-026',
  proveedor: ELE_PROVEEDOR,
  referencia: ELE_REF,
  fecha: ELE_FECHA,
  alcance: 'Acometida eléctrica desde el contador en la entrada de la finca hasta el cuadro general de la casa (≈120 m), con poste, caja CPM, cuadro de protecciones y legalización, para 8 kW.',
  partidas: [ELE_CODIGO],
  importeBase: null,
  descuentoPct: null,
  ajuste: null,
  ajusteNota: '',
  impuestoPct: 0,
  estado: 'aceptada',
  documentos: [`Presupuesto ${ELE_REF} (${ELE_PROVEEDOR}, 30/10/2026)`],
  notas: 'Total del documento: 8.643,00 € (dice «IVA 21 % no incluido»). Negociado por la propiedad en 5.989 € sin IVA (20/12/2026), con el mismo alcance y la misma forma de pago: 60 % al aceptar (3.593,40 €) y 40 % al final de la obra (2.395,60 €). La partida ELE-01 ya lleva el importe negociado. Sin pagos registrados.',
  totalesImpresos: null,
  condiciones: 'No incluye ningún trabajo ni material no descrito. Forma de pago: 60 % a la aceptación del presupuesto y 40 % al final de la obra (con el importe negociado de 5.989 €: 3.593,40 € y 2.395,60 €). La caseta de obra del contador y la colocación del poste corren a cargo de la constructora.',
  avisos: [
    'Con 25 mm² en 120 m y 8 kW (≈35 A) la caída de tensión sale ≈2,6 %; para una derivación individual de un solo usuario el REBT (ITC-BT-15) pide ≤1,5 %: pedir el cálculo al electricista (puede hacer falta 50 mm² o menos potencia).',
    'Solo cita fase y neutro: confirmar el conductor de protección de la derivación y quién hace la toma de tierra de la casa.',
    'La zanja no está incluida: confirmar que es la de ZAN-01 (agua y electricidad, 3.500 €) para no pagarla dos veces, y que el tubo de 63 mm no se cobra también ahí.',
  ],
});

/** Tareas de la fase 1 para las partidas añadidas. */
/** Tarea de la fase 1 para el LED de las vigas (25/10/2026): hay que hacerla antes de cerrar la cubierta. */
export const TAREA_LED_VIGAS: [string, string] = ['PAC-06', 'Antes de cerrar la cubierta: dejar tubos y cajas registrables para el LED de las vigas (salida en cada viga o cada dos, transformadores accesibles)'];
export const ADDED_TAREAS: [string, string][] = [
  ['PAC-11', 'Alzado de la casa 36 cm (partida de 2.500 €: relleno interior y elevación)'],
  ['PAC-04.1', 'Recrecido de muros hasta 6,00 m (ampliación del alzado de muros, +2.000 €)'],
  ['ZAN-01', 'Zanja y tubo de agua y electricidad desde el pozo y la caja eléctrica'],
  [DEP_CODIGO, 'Depósito enterrado de agua potable de 12.000 l: pedido, excavación, descarga, colocación y conexión'],
];

function partidas(): Partida[] {
  return [
    { ...pac(1, 'Demolición del techo actual y preparación para el nuevo', CAP.demoliciones, 1500, FASE_PAC,
      'Alcance de retirada de fibrocemento/amianto no especificado; requiere aclaración.'), pagos: [{ ...PAGO_DEMOLICION }] },
    pac(2, 'Demolición de muros para la abertura de 9 m y comunicación interior entrando por la puerta actual hacia la derecha', CAP.demoliciones, 1000, FASE_PAC),
    pac(3, 'Zuncho de 9 m, sección 40 × 70 cm con triple armado, conectado al cinturón de la casa (cinturón incluido)', CAP.estructura, 5000, FASE_PAC,
      'Característica estructural propuesta por el constructor, no cálculo validado.'),
    pac(4, 'Recrecido de muros con bloque de 20 cm hasta las alturas previstas, dejando huecos para ventanas y remate con cinturón de hormigón', CAP.estructura, 4500, FASE_PAC),
    // añadidos de la propiedad (10/10/2026) a la fase 1
    ...ADDED_PARTIDAS(),
    pac(5, 'Aberturas: además de la de 9 m, una ventana más en el comedor, una pequeña en el baño, dos en la habitación de abajo y dos en la de arriba', CAP.fachadas, 3700, FASE_PAC),
    pac(6, 'Cubierta plana con vigas de hormigón y revoltón cerámico terracota visto entre vigas (volta hacia arriba), relleno superior; obra básica, material y mano de obra', CAP.cubierta, 12000, FASE_PAC,
      'Difiere del informe de cubierta inclinada con panel sándwich; coordinar documentos antes de obras.'),
    pac(7, 'Perímetro de cubierta para recogida de aguas, impermeabilización y capa de mortero con pendientes; impermeabilización del mortero', CAP.cubierta, 7000, FASE_PAC),
    pac(8, 'Forjado (planxer) con vigas de madera y tablero de madera atornillado, sobre el baño, el futuro baño, la futura habitación y el pasillo', CAP.estructura, 3200, FASE_PAC),
    pac(9, 'Excavación y colocación de fosa séptica con desagüe y conexión de aguas grises (tubo de 110 preparado)', CAP.agua, 3200, FASE_PENDIENTE,
      'No seleccionada en el presupuesto: fase pendiente de asignar hasta confirmar.'),
    pac(10, 'Cisterna enterrada de 10 m² × 1,50 m (15 m³) con tapa a nivel, conexión de pluviales y cubos de polipropileno; montaje de bomba excluido', CAP.agua, 7000, FASE_PENDIENTE,
      'No seleccionada en el presupuesto: fase pendiente de asignar hasta confirmar. Montaje de bomba excluido.'),
    pac(11, 'Relleno interior con la tierra y piedra de la casa para elevar 15 cm y capa de hormigón de 6 cm', CAP.pavimentos, 2500, FASE_PAC,
      'No estaba seleccionada en el presupuesto. Según la propiedad (10/10/2026), esta partida de 2.500 € incluye el alzado de la casa de 36 cm y pasa a la fase 1. El documento habla de elevar 15 cm: aclarar con el constructor.'),
    pac(12, 'Escalera de hormigón sin revestir para conectar el altillo', CAP.estructura, 3000, FASE_PENDIENTE,
      'No seleccionada en el presupuesto: fase pendiente de asignar hasta confirmar.'),
    ...FASE2_PARTIDAS(),
    ...PEB_PARTIDAS(),
    ...EXTRAS_PARTIDAS(),
    ...PEB5_PARTIDAS(),
    ...ELE_PARTIDAS(),
    {
      id: 'p-solera-l', codigo: SOLERA_CODIGO,
      descripcion: 'Solera continua de cemento en L (frontal A de punta a punta y lateral del algarrobo)',
      capitulo: CAP.exterior, fase: 'f08',
      cantidad: null, unidad: 'm²', precio: null,
      proveedor: '', referencia: '', contratado: null, extras: null, real: null, pagos: [],
      notas: 'Superficie calculada sobre el modelo: unión de tramos sin duplicar la esquina, alcorque descontado; medidas propuestas.',
      origenPrecio: '', fechaPrecio: '', condicion: 'estimación', impuesto: null, base: null,
      vinculo: 'solera-l-area',
    },
  ];
}

export const PAC_SELECCION = ['PAC-01', 'PAC-02', 'PAC-03', 'PAC-04', 'PAC-05', 'PAC-06', 'PAC-07', 'PAC-08'];
export const PAC_NO_SELECCION = ['PAC-09', 'PAC-10', 'PAC-12'];

function ofertas(): Oferta[] {
  return [{
    id: 'o-pac26-0052',
    proveedor: PAC_PROVEEDOR,
    referencia: PAC_REF,
    fecha: PAC_FECHA,
    alcance: 'Selección rodeada en el documento (8 partidas): demolición de techo y muros, zuncho de 9 m, recrecido de muros, aberturas, cubierta plana con revoltón, perímetro e impermeabilización de cubierta y forjado de madera.',
    partidas: [...PAC_SELECCION],
    importeBase: null,
    descuentoPct: 10,
    ajuste: -1110,
    ajusteNota: 'Ajuste anotado a mano (33.000 €) pendiente de confirmación escrita. Sin IVA: los pagos se hacen desde el extranjero.',
    impuestoPct: 0,
    estado: 'recibida',
    documentos: [`Presupuesto ${PAC_REF} (${PAC_PROVEEDOR}, 26/05/2026), con nota manuscrita`],
    notas: 'Oferta recibida: no aceptada ni pagada. El descuento comercial del 10 % se aplica una sola vez sobre la selección; el ajuste a 33.000 € no lleva un segundo descuento.',
    totalesImpresos: {
      subtotal: 53600, descuento: 5360, base: 48240, impuestos: 10130.4, total: 58370.4,
      nota: 'Totales impresos del presupuesto completo (12 partidas, incluidas las 4 no seleccionadas por 15.700 €). Solo informativos: no se suman a la selección.',
    },
    condiciones: 'Gestión de residuos según el documento (texto para revisión técnica, no instrucciones de ejecución): «La piedra y la tierra de los muros se quedarán en el terreno; la tierra sobrante de la excavación para la fosa séptica y la cisterna también; solo se llevarán a vertedero controlado los elementos no naturales que no se puedan dejar en el terreno.»',
    avisos: [
      'La demolición del techo no incluye de forma especificada la retirada de amianto/fibrocemento: requiere aclaración.',
      'La cubierta plana propuesta difiere del informe (cubierta inclinada con panel sándwich): coordinar documentos antes de obras.',
      'El zuncho de 40 × 70 cm es una característica propuesta por el constructor, no un cálculo estructural validado.',
    ],
  }, OFERTA_DEPOSITO(), OFERTA_PEB(), OFERTA_PEB5(), OFERTA_ELE()];
}

// ---------------------------------------------------------------- seguimiento de obra

export const SEGUIMIENTO_FECHA = '2026-10-21';
/** el techo queda plano a 6 m en toda la casa (propiedad, 28/10/2026): se abandona el escalón del comedor */
export const MOTIVO_RECRECIDO = 'Recrecido de muros (PAC-04 y su ampliación PAC-04.1) hasta 6,00 m en toda la casa: la propiedad decide el techo todo plano a 6 m (28/10/2026), sin la zona de comedor más baja.';
const seg = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});

/**
 * Fotos de la propiedad del 21/10/2026 (Referencias → «Situación de la obra»): qué se ve y a qué partida va.
 * Lo que no se puede confirmar con fotos queda «a comprobar»; no se anotan avances en % ni fechas de inicio.
 * Lo que no tenía partida (alicatados y chimenea antigua, placa ondulada del anexo, trozos grises del escombro) lo descartó la propiedad (21/10/2026).
 */
export const SEGUIMIENTO_DESCARTADO = ['06', '08', '09'].map((n) => `seg-${SEGUIMIENTO_FECHA}-${n}`);

export const SEGUIMIENTO_2026_10_21 = (): Record<string, Seguimiento[]> => ({
  [FASE_PAC]: [
    seg(1, 'PAC-01', 'en curso', 'Cubierta de la casa retirada en buena parte: tejas, tablero cerámico y aislamiento abajo; los muros quedan al aire.',
      'Demolición del techo actual (PAC-01).', ['01-cubierta-retirada', '12-ventana-escombro', '08-lateral', '15-retirada-escombro']),
    seg(2, 'PAC-01', 'en curso', 'Viguetas pretensadas: unas retiradas y acopiadas junto al frontal B; otras todavía apoyadas sobre los muros de mampostería.',
      'Son parte del techo actual que se demuele (PAC-01); la cubierta nueva lleva sus propias vigas (PAC-06).', ['01-cubierta-retirada', '04-acopio', '05-frontal-b-alto', '14-apoyo-viguetas']),
    seg(3, 'PAC-01', 'en curso', 'Escombro de la cubierta dentro de la casa y capazos llenos acopiados fuera.',
      'Residuos de la demolición del techo (PAC-01). Según el presupuesto, la piedra y la tierra se quedan en la finca y solo va a vertedero controlado lo que no es natural (tejas, ladrillo, aislamiento…).', ['15-retirada-escombro', '04-acopio', '12-ventana-escombro']),
    seg(4, 'PAC-01', 'a comprobar', 'Andamio montado en el frontal B.',
      'El presupuesto no tiene partida de medios auxiliares: se entiende incluido en los trabajos (demolición y después recrecido, PAC-04). A confirmar con el constructor.', ['05-frontal-b-alto', '06-frontal-b']),
    seg(5, 'PAC-01', 'a comprobar', 'Coronación del muro de la casa junto al anexo de los depósitos rota al desmontar la cubierta (mampostería al descubierto).',
      'Consecuencia de la demolición del techo (PAC-01); se rehace con el recrecido de muros y el cinturón de hormigón (PAC-04). Comprobar que no afecta al muro del anexo.', ['03-anexo-muro-roto', '10-anexo-desde-dentro']),
    seg(7, 'PAC-04', 'pendiente', 'Coronación de los muros a la vista, a la espera del recrecido con bloque y el cinturón de hormigón.',
      MOTIVO_RECRECIDO, ['13-coronacion', '05-frontal-b-alto']),
    seg(10, 'PAC-11', 'en curso', 'Incremento de 36 cm del suelo interior (relleno con la tierra y la piedra de la casa y capa de hormigón).',
      'Indicado por la propiedad (21/10/2026), sin fotos. PAC-11 incluye el alzado de la casa de 36 cm (propiedad, 10/10/2026); el documento del presupuesto habla de elevar 15 cm: aclarar con el constructor.', []),
    seg(11, 'PAC-01', 'en curso', 'Vista de dron: retirada la cubierta de la parte central de la casa (muros al aire y escombro dentro); los dos extremos todavía conservan la cubierta de placa ondulada.',
      'Demolición del techo actual (PAC-01): falta retirar lo que queda en los extremos.', ['16-dron-cenital', '17-dron-cenital-2', '18-dron-alto', '19-dron-finca']),
  ],
});

/**
 * Fotos de la propiedad del 11/11/2026 (Referencias → «Situación de la obra (11/11/2026)»). Solo lo que se ve;
 * sin % de avance ni fechas. Las dudas técnicas quedan «a comprobar» con el constructor.
 */
export const SEGUIMIENTO_FECHA_1111 = '2026-11-11';
const seg11 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1111}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1111, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_11_11 = (): Seguimiento[] => [
  seg11(1, 'PAC-01', 'en curso', 'Cubierta de la casa retirada; sobre el muro de mampostería queda todavía un trozo de cubierta de placa ondulada.',
    'Demolición del techo actual (PAC-01): falta retirar lo que queda sobre el muro de piedra.', ['29-piedra-de-cerca', '31-muros-en-pie', '27-muro-piedra']),
  seg11(2, EXTRAS_CODIGO, 'en curso', 'Derribo de las paredes actuales empezado: quedan en pie el bloque del baño actual, el muro de mampostería y el muro encalado con la puerta.',
    'Los extras pactados (EXT-01) incluyen el derribo de las paredes actuales y los muros nuevos de bloque en toda la casa.', ['31-muros-en-pie', '32-muro-puerta', '28-cuarto-bano', '20-zanjas-y-bano']),
  seg11(3, EXTRAS_CODIGO, 'en curso', 'Zanjas de la cimentación corrida abiertas y replanteadas con cuerda, con las armaduras colocadas (a lo largo del muro largo, en las esquinas y junto al olivo). Aún sin hormigonar.',
    'Cimentación de los muros nuevos, dentro de los extras pactados (EXT-01); cimiento previsto de 30 × 40 cm.', ['20-zanjas-y-bano', '23-zanja-frontal-b', '24-zanja-y-acopio', '26-zanjas-esquina', '30-zanja-bajo-olivo', '34-zanja-olivo']),
  seg11(4, EXTRAS_CODIGO, 'a comprobar', 'En las fotos las armaduras están apoyadas sobre el fondo de tierra de la zanja.',
    'Antes de hormigonar, confirmar con el constructor el hormigón de limpieza y los separadores para que la armadura quede recubierta, y quién ha calculado el cimiento de 30 × 40 cm (EXT-01).', ['26-zanjas-esquina', '28-cuarto-bano', '30-zanja-bajo-olivo', '22-muro-y-zanja']),
  seg11(5, EXTRAS_CODIGO, 'a comprobar', 'Zanja pegada al olivo con raíces a la vista en la pared de la zanja.',
    'Excavación de la cimentación (EXT-01): pedir que las raíces gruesas se corten limpias y no se arranquen, y que la zanja no quede abierta mucho tiempo.', ['34-zanja-olivo', '30-zanja-bajo-olivo']),
  seg11(6, 'PAC-11', 'en curso', 'Interior vaciado y con tierra y piedra extendidas; montones de escombro mezclado (teja, cerámica, enlucido) dentro del perímetro.',
    'Relleno del alzado de 36 cm (PAC-11). Según el presupuesto, la piedra y la tierra se quedan en la finca y lo que no es natural va a vertedero: confirmar que el escombro mezclado no se usa como relleno.', ['27-muro-piedra', '32-muro-puerta', '33-muro-puerta-olivo', '21-desde-olivar']),
];

/** Fotos de la propiedad del 16/11/2026 (Referencias → «Situación de la obra (16/11/2026)»): cimentación hormigonada y esperas de pilares. */
export const SEGUIMIENTO_FECHA_1116 = '2026-11-16';
const seg16 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1116}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1116, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_11_16 = (): Seguimiento[] => [
  seg16(1, EXTRAS_CODIGO, 'en curso', 'Zapatas corridas hormigonadas en buena parte del perímetro: a lo largo del muro largo (pegadas al muro encalado y al de mampostería) y en las esquinas delante del baño actual.',
    'Cimentación de los muros nuevos, dentro de los extras pactados (EXT-01).', ['38-zapata-frontal-b', '39-zapata-frontal-b-2', '40-zapatas-cuarto', '45-zapata-muro-piedra', '48-zapata-muro-encalado', '50-zapata-muro-encalado-2']),
  seg16(2, EXTRAS_CODIGO, 'en curso', 'Esperas de pilares (jaulas de 4 barras con estribos) sobre la zapata, en las esquinas y en fila cada ≈2–3 m; en algunos arranques ya hay bloques de 20 con la armadura pasando por los huecos.',
    'El muro nuevo de bloque lleva pilares armados (EXT-01): responde a la duda de si llevaba pilares. Confirmar con el constructor que se atan arriba al cinturón de hormigón (PAC-04) y quién los ha calculado.', ['37-esperas-esquina', '41-zapata-esperas', '46-esperas-en-fila', '49-arranque-pilar', '47-zapata-caseta']),
  seg16(3, EXTRAS_CODIGO, 'pendiente', 'Quedan tramos de zanja abiertos con la armadura sin hormigonar: junto al olivo grande y en la esquina entre el olivo y el algarrobo.',
    'Resto de la cimentación de los muros nuevos (EXT-01).', ['42-zanja-olivar', '43-zanja-olivo', '44-zanja-esquina-algarrobo', '36-zanja-algarrobo']),
  seg16(4, EXTRAS_CODIGO, 'a comprobar', 'Hueco bajo la solera del baño actual, justo al lado de la zapata nueva.',
    'Confirmar que se rellena y compacta (o se hormigona) antes de levantar el muro (EXT-01): no debe quedar un vacío debajo del arranque.', ['38-zapata-frontal-b', '39-zapata-frontal-b-2']),
  seg16(5, EXTRAS_CODIGO, 'a comprobar', 'En el bloque del baño actual se ve una cara nueva de bloque blanco con un hueco marcado.',
    'Preguntar al constructor qué es: si es un cierre provisional o el arranque de la caseta del cuarto técnico (incluida en EXT-01).', ['42-zanja-olivar', '47-zapata-caseta']),
  seg16(6, EXTRAS_CODIGO, 'en curso', 'Acopio en obra: grava, palés de bloque de hormigón de 20 repartidos alrededor de la casa y material tapado con plástico.',
    'Material para la cimentación y los muros nuevos de bloque de 20 (EXT-01).', ['35-acopio-grava', '43-zanja-olivo']),
];

/** Fotos de la propiedad del 19–20/11/2026 (Referencias → «Situación de la obra (19–20/11/2026)»): muros de bloque en marcha. */
export const SEGUIMIENTO_FECHA_1120 = '2026-11-20';
const seg20 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1120}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1120, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_11_20 = (): Seguimiento[] => [
  seg20(1, EXTRAS_CODIGO, 'en curso', 'Muros nuevos de bloque de 20 levantándose en el extremo de la casa contrario al algarrobo: unas 7 hiladas (≈1,5 m) en parte del recinto y 1–2 hiladas en el resto, a cordel, con los pilares armados metidos en los huecos del bloque.',
    'Muros nuevos de bloque en toda la casa (EXT-01).', ['51-muros-bloque', '53-muros-bloque-3', '56-muro-alto-pilares', '58-muros-atardecer', '59-albanil-hilada', '66-dron-cenital']),
  seg20(2, EXTRAS_CODIGO, 'hecho', 'Perímetro de zapatas completo: los tramos que el 16/11 seguían abiertos junto al olivo grande ya están hormigonados.',
    'Cimentación de los muros nuevos (EXT-01).', ['63-zapata-olivo', '64-zapata-olivo-2', '54-zapata-frontal-a', '66-dron-cenital']),
  seg20(3, EXTRAS_CODIGO, 'en curso', 'El bloque del baño antiguo se está derribando (se ven sus azulejos) y el muro nuevo llega hasta él.',
    'Derribo de las paredes actuales (EXT-01).', ['60-bano-antiguo', '61-muro-bano-antiguo', '59-albanil-hilada']),
  seg20(4, EXTRAS_CODIGO, 'a comprobar', 'Siguen en pie el muro de mampostería y el muro encalado con la puerta.',
    'Los extras pactados incluyen el derribo de las paredes actuales (EXT-01): confirmar cuándo se derriban o si alguno se conserva, y cómo se une con el muro nuevo.', ['55-muros-viejos', '52-muros-bloque-2', '65-dron-oblicua']),
  seg20(5, EXTRAS_CODIGO, 'a comprobar', 'Pequeños huecos en la primera hilada de bloque, a ras de la zapata.',
    'Preguntar al constructor para qué son (desagüe, ventilación o paso de tubos) y si se cierran después (EXT-01).', ['51-muros-bloque', '53-muros-bloque-3', '52-muros-bloque-2']),
  seg20(6, 'PAC-11', 'a comprobar', 'Interior relleno de piedra y tierra con trozos de teja, cerámica y azulejo mezclados.',
    'Relleno del alzado de 36 cm (PAC-11): el presupuesto deja en la finca solo la piedra y la tierra; confirmar que el escombro mezclado no queda bajo la solera.', ['62-relleno-interior', '54-zapata-frontal-a', '53-muros-bloque-3']),
];

/** Fotos de la propiedad del 26/11/2026: muros a altura completa en un extremo y primer forjado de viguetas. */
export const SEGUIMIENTO_FECHA_1126 = '2026-11-26';
const seg26 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1126}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1126, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_11_26 = (): Seguimiento[] => [
  seg26(1, EXTRAS_CODIGO, 'en curso', 'Muros nuevos de bloque de 20 a altura completa (≈3 m) en el extremo de la casa y el muro largo terminado arriba, con las esperas de los pilares.',
    'Muros nuevos de bloque en toda la casa (EXT-01).', ['67-muros-atardecer', '69-recinto-interior', '73-muro-coronacion', '76-muro-esperas', '77-muro-olivo']),
  seg26(2, EXTRAS_CODIGO, 'en curso', 'Caseta del cuarto técnico levantada a altura completa, con hueco de puerta y dintel, y su forjado colocado encima (confirmado por la propiedad, 26/11/2026).',
    'Caseta del cuarto técnico, dentro de los extras pactados (EXT-01).', ['71-caseta-puerta', '82-caseta-olivo']),
  seg26(3, EXTRAS_CODIGO, 'a comprobar', 'Forjado de la caseta del cuarto técnico (será la terraza del altell): viguetas pretensadas con bovedilla cerámica plana, apuntaladas.',
    'Caseta incluida en los extras (EXT-01). Confirmar con el constructor que, al ser terraza transitable, lleva capa de compresión con mallazo, pendientes hacia la gárgola de la cadena de lluvia, aislamiento e impermeabilización. En la casa el techo va visto con revoltón cerámico terracota (volta, PAC-06), no con bovedilla plana: confirmarlo antes de empezar allí.', ['72-forjado-desde-abajo', '75-viguetas-nivel', '79-apuntalando', '81-viguetas-cielo']),
  seg26(4, EXTRAS_CODIGO, 'a comprobar', 'La primera hilada del muro nuevo se levanta pegada por fuera al muro encalado viejo, que sigue en pie.',
    'Derribo de las paredes actuales y muros nuevos (EXT-01): confirmar que el muro viejo se derriba después y que no queda un doble muro.', ['74-muro-junto-encalado', '67-muros-atardecer']),
  seg26(5, 'PAC-11', 'a comprobar', 'Sigue habiendo escombro mezclado (azulejos, cerámica, ladrillo) dentro de la casa.',
    'Relleno del alzado de 36 cm (PAC-11): el escombro mezclado no debe quedar bajo la solera; antes de la solera, impermeabilización de la franja interior del muro y lámina.', ['78-hueco-escombro', '69-recinto-interior', '79-apuntalando']),
];

/** Fotos de la propiedad del 27/11/2026: peto de la terraza de la caseta, XPS perimetral y poda del algarrobo. */
export const SEGUIMIENTO_FECHA_1127 = '2026-11-27';
const seg27 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1127}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1127, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_11_27 = (): Seguimiento[] => [
  seg27(1, EXTRAS_CODIGO, 'en curso', 'Peto de bloque de la terraza del altell levantándose sobre el forjado de la caseta del cuarto técnico.',
    'Caseta del cuarto técnico (EXT-01). Antes de acabar la terraza: capa de compresión, pendientes hacia la gárgola, aislamiento e impermeabilización con remonte en el peto.', ['83-caseta-peto', '89-peto-terraza', '94-terraza-peto-bloques']),
  seg27(2, EXTRAS_CODIGO, 'a comprobar', 'Planchas de XPS colocadas en vertical al pie de los muros, por dentro de la caseta (≈40–50 cm).',
    'Parece el aislamiento del canto de la solera o el encofrado perdido del suelo. Confirmar con el constructor si va también XPS horizontal bajo la solera y la lámina, y si en la casa se hará igual (oferta del XPS pendiente).', ['85-caseta-xps', '87-caseta-xps-suelo']),
  seg27(3, EXTRAS_CODIGO, 'a comprobar', 'El muro de piedra y el muro encalado siguen en pie; el interior de esa zona se ha vaciado y hay una zanja abierta.',
    'Derribo de las paredes actuales (EXT-01): confirmar cuándo se derriban y para qué es la zanja (cimentación o instalaciones).', ['91-muros-viejos-vaciado']),
  seg27(5, 'PAC-11', 'a comprobar', 'Sigue habiendo escombro mezclado dentro de la caseta y de la casa.',
    'Relleno del alzado (PAC-11): retirar el escombro mezclado antes de la solera.', ['87-caseta-xps-suelo', '86-caseta-olivar']),
];

/** Fotos de la propiedad del 03/12/2026: solera de la caseta con XPS, derribo de los muros viejos. */
export const SEGUIMIENTO_FECHA_1203 = '2026-12-03';
const seg03 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1203}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1203, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_12_03 = (): Seguimiento[] => [
  seg03(1, EXTRAS_CODIGO, 'en curso', 'Solera interior de la caseta del cuarto técnico hormigonada, con XPS de 40 mm (ChovAFOAM 300 M40) en el canto perimetral; dos huecos altos en la fachada y pilares rellenos de hormigón.',
    'Caseta y XPS dentro de los extras (EXT-01). Confirmar si bajo la solera hay XPS horizontal y lámina, y para qué son los dos huecos altos (ventilación de la aerotermia o ventanas).', ['97-caseta-solera-ventanas', '100-solera-caseta', '101-solera-caseta-puerta']),
  seg03(2, EXTRAS_CODIGO, 'en curso', 'XPS en obra: ChovAFOAM 300 M40 de BMI, 40 mm, λ 0,034 W/mK, R 1,15 m²K/W, 300 kPa a compresión.',
    'Aislamiento pactado en los extras (EXT-01, +5.000 €). Material adecuado para bajo solera; 40 mm es el mínimo razonable (con suelo radiante, mejor 50–60 mm).', ['98-xps-etiqueta', '99-xps-acopio']),
  seg03(3, EXTRAS_CODIGO, 'en curso', 'Derribo de los muros viejos empezado: se tira el muro junto al algarrobo; siguen en pie la mampostería y el encalado del frontal B, con el muro nuevo a su pie.',
    'Derribo de las paredes actuales (EXT-01).', ['96-derribo-muro-viejo', '95-frontal-b-acopio', '103-muros-viejos-algarrobo', '104-muro-nuevo-muros-viejos']),
  seg03(4, EXTRAS_CODIGO, 'a comprobar', 'Manchas de agua en las hiladas altas del muro de bloque.',
    'Agua de lluvia entrando por la coronación abierta (EXT-01): tapar la coronación de los muros cuando llueva hasta que se haga el cinturón; que el bloque se seque antes de revestir.', ['102-muro-coronacion-manchas']),
  seg03(5, EXTRAS_CODIGO, 'a comprobar', 'Solera de la caseta: XPS horizontal bajo la solera (no solo en el canto) y malla de acero apoyada directamente sobre el XPS, sin separadores; no se ve lámina de polietileno.',
    'XPS dentro de los extras (EXT-01). La malla debe ir sobre separadores de 2–3 cm para quedar dentro del hormigón; confirmar si hay lámina de polietileno bajo el XPS. En la casa: relleno limpio, lámina con remonte de 15–20 cm, XPS, malla con separadores y hormigón.', ['105-xps-mallazo-solera']),
];

/** Fotos de la propiedad del 08/12/2026: impermeabilización bituminosa de la terraza y derribo del muro encalado. */
export const SEGUIMIENTO_FECHA_1208 = '2026-12-08';
const seg08 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1208}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1208, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_12_08 = (): Seguimiento[] => [
  seg08(1, EXTRAS_CODIGO, 'a comprobar', 'Terraza de la caseta con una capa bituminosa negra en toda la superficie y subiendo por el peto; en obra, bidones de Supermul (BMI · Chova), un imprimador de emulsión bituminosa que según su etiqueta no es apto para intemperie.',
    'Caseta y terraza del altell (EXT-01). El Supermul es la imprimación previa a una lámina asfáltica, no una impermeabilización final: confirmar que encima va lámina (o membrana apta para exterior), aislamiento, pendientes hacia la gárgola y protección transitable. No se ven pendientes ni desagüe.', ['112-terraza-impermeabilizada', '113-terraza-impermeabilizada-2', '114-terraza-esquina-peto', '106-supermul', '107-supermul-etiqueta']),
  seg08(2, EXTRAS_CODIGO, 'a comprobar', 'Peto de la terraza con los huecos del bloque abiertos arriba y esperas de pilar en las esquinas.',
    'Cerrar los huecos y rematar el peto con albardilla o la piedra de remate (PEB26-0005) para que el agua no entre en el bloque.', ['114-terraza-esquina-peto', '110-pilar-peto']),
  seg08(3, EXTRAS_CODIGO, 'en curso', 'Derribado el muro encalado del frontal B; sigue en pie el muro de mampostería. Muro nuevo de bloque con pilares armados en marcha y XPS verde al pie del muro nuevo junto al olivo.',
    'Derribo de las paredes actuales y muros nuevos (EXT-01).', ['109-muro-piedra-xps', '111-muro-nuevo-pilares']),
  seg08(4, 'PAC-11', 'a comprobar', 'Sigue habiendo escombro mezclado (teja, azulejo, cerámica) en el interior de la casa.',
    'Relleno del alzado (PAC-11): retirarlo antes de la solera.', ['109-muro-piedra-xps', '111-muro-nuevo-pilares']),
];

/** Estado indicado por la propiedad el 10/12/2026 (sin fotos nuevas). */
export const SEGUIMIENTO_FECHA_1210 = '2026-12-10';
export const SEGUIMIENTO_2026_12_10 = (): Seguimiento[] => [
  { id: `seg-${SEGUIMIENTO_FECHA_1210}-01`, fecha: SEGUIMIENTO_FECHA_1210, partida: EXTRAS_CODIGO, estado: 'hecho', fotos: [],
    texto: 'Caseta del cuarto técnico (caseta de máquinas) realizada (propiedad, 10/12/2026).',
    motivo: 'Indicado por la propiedad (10/12/2026). Caseta de los extras pactados (EXT-01). Queda abierto el acabado de la terraza de encima: lámina o membrana sobre la imprimación, aislamiento, pendientes y desagüe.' },
];

/** Fotos de la propiedad del 15/12/2026: murete con zuncho y relleno exterior alrededor del algarrobo y el olivo; muros de la casa. */
export const SEGUIMIENTO_FECHA_1215 = '2026-12-15';
const seg15 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1215}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1215, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_12_15 = (): Seguimiento[] => [
  seg15(1, EXTRAS_CODIGO, 'en curso', 'Murete perimetral de bloque con zuncho en U armado (sin hormigonar todavía) por fuera de la casa, que encierra un relleno de piedra y escombro donde están el olivo grande y el algarrobo.',
    'Confirmado por la propiedad (15/12/2026): es el muro de la solera en L / porche (antes PEB-05 y PEB-06, ahora dentro de los extras EXT-01). Confirmar con el constructor la cota final de la solera respecto al suelo interior y la pendiente del 1,5–2 % hacia la canaleta.', ['118-murete-zuncho-algarrobo', '128-murete-zuncho', '121-olivo-relleno-murete', '122-olivar-murete']),
  seg15(2, EXTRAS_CODIGO, 'a comprobar', 'El relleno llega hasta el tronco del algarrobo y del olivo: no se ha dejado alcorque y el cuello de la raíz queda enterrado.',
    'En el diseño los dos árboles tienen alcorque permeable (algarrobo Ø 3,10 m, olivo Ø 2,00 m). Subir el terreno contra el tronco ahoga las raíces y pudre la corteza: retirar el relleno del círculo del alcorque hasta el nivel original del suelo y separarlo con un bordillo o murete bajo antes de hormigonar.', ['117-algarrobo-relleno', '125-algarrobo-relleno-tronco', '124-olivo-relleno-murete-2', '119-olivo-muros-nuevos']),
  seg15(3, EXTRAS_CODIGO, 'a comprobar', 'El relleno de la solera exterior es escombro mezclado (bloque, teja, cerámica, azulejo) con piedra y tierra.',
    'Bajo una solera conviene relleno compactado por tongadas y una capa de zahorra o grava limpia encima; los trozos huecos de cerámica y bloque dejan vacíos que asientan y agrietan el hormigón. Preguntar cómo se va a compactar y qué capa va bajo la solera.', ['125-algarrobo-relleno-tronco', '130-recinto-relleno-muro-viejo', '129-muro-relleno-olivar']),
  seg15(4, EXTRAS_CODIGO, 'en curso', 'Muros nuevos de bloque de la casa levantándose: la caseta a altura completa y el resto a media altura, con esperas de pilar; queda en pie un tramo de muro viejo encalado junto al algarrobo.',
    'Muros nuevos y derribo de las paredes actuales (EXT-01). Igual que el 03/12: tapar la coronación de los muros si llueve hasta que se haga el cinturón.', ['127-muros-bloque-caseta', '126-interior-muro-nuevo', '131-caseta-muro-nuevo', '120-olivo-muros-nuevos-2', '130-recinto-relleno-muro-viejo']),
];

/** Seguimiento con las fotos de la obra del 21/12/2026 (propiedad: «Situación actual»). */
export const SEGUIMIENTO_FECHA_1221 = '2026-12-21';
const seg21 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1221}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1221, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_12_21 = (): Seguimiento[] => [
  seg21(1, EXTRAS_CODIGO, 'en curso', 'Muros de bloque de la casa: la esquina del extremo de la caseta ya está a altura completa y el resto sigue a media altura, con las esperas de pilar asomando y andamio montado.',
    'Muros nuevos (EXT-01). Igual que el 15/12: tapar la coronación de los muros si llueve hasta que se hormigone el cinturón, y comprobar que las esperas quedan aplomadas y con el recubrimiento previsto antes de encofrar los pilares.', ['147-muros-altos-xps', '135-interior-muros-altos', '136-interior-hacia-cuarto', '137-interior-esperas', '134-esquina-espera-pilar', '141-andamio-xps-exterior']),
  seg21(2, EXTRAS_CODIGO, 'en curso', 'Zócalo de placas de XPS pegado en la base de los muros, por dentro y por fuera, con adhesivo en sacos (Ecolanic).',
    'El XPS aguanta la humedad del terreno, pero se degrada al sol: no dejarlo mucho tiempo expuesto y protegerlo (o cubrirlo) antes del relleno y la solera. Comprobar con el constructor hasta qué cota llega y cómo se remata contra la solera exterior y la canaleta.', ['133-interior-escombro-xps', '141-andamio-xps-exterior', '147-muros-altos-xps', '139-adhesivo-xps']),
  seg21(3, EXTRAS_CODIGO, 'a comprobar', 'El interior de la casa sigue lleno de piedra, tierra y escombro (bloque roto, restos de hormigón), sin nivelar.',
    'Si este relleno queda bajo la solera interior, conviene compactarlo por tongadas y poner encima una capa de grava limpia o zahorra y la lámina antes del aislamiento y el hormigón; los trozos huecos de bloque dejan vacíos que asientan. Preguntar al constructor qué se retira y qué se queda.', ['133-interior-escombro-xps', '134-esquina-espera-pilar', '136-interior-hacia-cuarto', '138-interior-algarrobo']),
  seg21(4, EXTRAS_CODIGO, 'a comprobar', 'Murete perimetral de la solera en L terminado y relleno con escombro cerámico (teja, azulejo, ladrillo); el relleno sigue llegando hasta el tronco del algarrobo y del olivo, sin alcorque.',
    'Sigue pendiente lo anotado el 15/12: retirar el relleno del círculo del alcorque (algarrobo Ø 3,10 m, olivo Ø 2,00 m) hasta el suelo original y separarlo con un bordillo antes de hormigonar; y bajo la solera, relleno compactado con capa de grava o zahorra encima. Hay ramas cortadas del algarrobo amontonadas delante del murete (la poda no tiene partida en el presupuesto): confirmar qué se ha cortado, porque el algarrobo da la sombra del porche, y retirar los restos.', ['142-murete-y-muro', '143-algarrobo-relleno-ceramica', '144-olivo-relleno-ceramica', '145-murete-esquina-olivo', '146-poda-algarrobo']),
  seg21(5, EXTRAS_CODIGO, 'en curso', 'Acopio en obra de mortero M7,5 en sacos, bloque y piedra junto a los olivos.',
    'Material de los muros (EXT-01). Mantener los sacos tapados y sobre palé por la lluvia.', ['140-mortero-m75', '132-acopio-piedra-bloque']),
];

/** Seguimiento con las fotos de la obra del 28/12/2026 (propiedad: «Situación actual»). */
export const SEGUIMIENTO_FECHA_1228 = '2026-12-28';
const seg28 = (n: number, partida: string, estado: Seguimiento['estado'], texto: string, motivo: string, fotos: string[]): Seguimiento => ({
  id: `seg-${SEGUIMIENTO_FECHA_1228}-${String(n).padStart(2, '0')}`, fecha: SEGUIMIENTO_FECHA_1228, texto, partida, motivo, estado, fotos: fotos.map((f) => `obra-${f}`),
});
export const SEGUIMIENTO_2026_12_28 = (): Seguimiento[] => [
  seg28(1, EXTRAS_CODIGO, 'en curso', 'La fachada larga ya está a altura completa en todo su largo, con las esperas de pilar asomando en la coronación, el hueco de la puerta con su dintel y el zócalo de XPS por fuera.',
    'Muros nuevos (EXT-01). Siguiente paso: pilares y cinturón. Hasta hormigonarlo, tapar la coronación si llueve; comprobar que el dintel de la puerta apoya al menos 20 cm a cada lado y que las esperas quedan aplomadas.', ['148-fachada-larga-esperas', '149-fachada-larga-andamio', '150-fachada-larga-sombra', '151-coronacion-muro']),
  seg28(2, 'PEB-02', 'en curso', 'Tubo de saneamiento gris tendido en una zanja a lo largo del interior, con las bajantes verticales al fondo; todavía sin tapar.',
    'Antes de taparlo: pendiente continua hacia la fosa (mínimo 2 %), cama y recubrimiento de arena sin piedras contra el tubo, registro en los cambios de dirección y prueba llenándolo de agua. Hacer fotos con el metro antes de enterrarlo y comprobar que las bajantes caen donde van los baños y la cocina del plano R11.', ['152-zanja-saneamiento', '153-saneamiento-desde-muro', '154-saneamiento-y-murete', '155-esquina-bajante']),
  seg28(3, 'PAC-11', 'a comprobar', 'El interior sigue con el relleno de piedra y escombro sin nivelar ni compactar alrededor de la zanja.',
    'Igual que el 21/12: compactar por tongadas y poner grava o zahorra y la lámina antes del aislamiento y la solera; no dejar bloque roto hueco bajo la solera.', ['152-zanja-saneamiento', '154-saneamiento-y-murete', '155-esquina-bajante']),
  seg28(4, 'SOL-01', 'en curso', 'Murete perimetral de la solera exterior con placas de XPS por la cara interior; armadura de un pilar levantada junto al olivo y un tubo negro que entra por la esquina del murete.',
    'Confirmar con el constructor qué es ese pilar (porche o pérgola) y que su posición coincide con el plano; y para qué es el tubo negro (agua desde el pozo, ZAN-01) y que quede enfundado bajo la solera, con su recorrido anotado.', ['156-solera-armadura-pilar', '157-solera-olivo-sierra', '158-murete-xps-olivo', '159-murete-xps-muros', '160-murete-algarrobo-podado', '161-murete-esquina-tubo']),
  seg28(5, 'SOL-01', 'a comprobar', 'Sigue el escombro cerámico (mucho azulejo plano) contra los troncos del algarrobo y del olivo, y el algarrobo se ve muy podado.',
    'Pendiente desde el 15/12: alcorque libre alrededor de los troncos (algarrobo Ø 3,10 m, olivo Ø 2,00 m) antes de hormigonar. El azulejo plano deja huecos y asienta: retirarlo o triturarlo y compactar. Confirmar qué se ha podado del algarrobo, que da la sombra del porche.', ['162-algarrobo-escombro', '163-escombro-azulejo', '160-murete-algarrobo-podado']),
];

/** Observación añadida después de la primera carga del seguimiento: alzado de 36 cm en curso. */
export const SEGUIMIENTO_ALZADO_ID = `seg-${SEGUIMIENTO_FECHA}-10`;
export const SEGUIMIENTO_DRON_ID = `seg-${SEGUIMIENTO_FECHA}-11`;

// ---------------------------------------------------------------- fases

const t = (faseId: string, i: number, texto: string, partida = '') => ({ id: `${faseId}-t${i}`, texto, hecha: false, partida });

const fase = (id: string, nombre: string, descripcion: string, tareas: string[], extra: Partial<Fase> = {}): Fase => ({
  id, nombre, descripcion,
  tareas: tareas.map((x, i) => t(id, i + 1, x)),
  dependencias: [], requisitos: [],
  previstoInicio: '', previstoFin: '', realInicio: '', realFin: '',
  responsable: '', estado: 'sin empezar', documentos: [], observaciones: '', bloqueos: [], avisos: [], seguimiento: [],
  ...extra,
});

const PAC_TAREAS: [string, string][] = [
  ['PAC-01', 'Demolición del techo actual y preparación para el nuevo'],
  ['PAC-02', 'Demolición de muros para la abertura de 9 m y comunicación interior'],
  ['PAC-03', 'Zuncho de 9 m (40 × 70 cm, triple armado) conectado al cinturón'],
  ['PAC-04', 'Recrecido de muros con bloque de 20 cm y cinturón de hormigón'],
  ['PAC-05', 'Aberturas adicionales (comedor, baño, habitaciones)'],
  ['PAC-06', 'Cubierta plana con vigas de hormigón y revoltón cerámico'],
  ['PAC-07', 'Perímetro de cubierta, impermeabilización y mortero con pendientes'],
  ['PAC-08', 'Forjado (planxer) de madera sobre baño, futuro baño, habitación y pasillo'],
];

function fases(): Fase[] {
  const obs = SEGUIMIENTO_2026_10_21();
  return [
    fase('f01', '1 · Levantamiento, definición de uso y proyecto', 'Contrastar medidas, distribución, estructura, cubierta, altillo y aberturas.',
      ['Contrastar medidas', 'Contrastar distribución', 'Contrastar estructura', 'Contrastar cubierta', 'Contrastar altillo', 'Contrastar aberturas']),
    fase('f02', '2 · Tramitación y trabajos previos', 'Permisos aplicables, comprobación del fibrocemento y gestión especializada si corresponde.',
      ['Identificar y solicitar los permisos aplicables', 'Comprobar el fibrocemento', 'Gestión especializada del fibrocemento si corresponde'],
      { dependencias: ['f01'], tareas: [...['Identificar y solicitar los permisos aplicables', 'Comprobar el fibrocemento', 'Gestión especializada del fibrocemento si corresponde'].map((x, i) => t('f02', i + 1, x)), ...TAREAS_FOSA.map(([id, texto]) => ({ id: `f02-${id}`, texto, hecha: false, partida: '' }))] }),
    fase(FASE_PAC, 'Fase 1 · Estructura, aberturas, cubierta y forjado (presupuesto PAC26-0052)',
      'Partidas seleccionadas del presupuesto PAC26-0052 (oferta recibida, no aceptada) y añadidos de la propiedad: alzado de la casa 36 cm (PAC-11), recrecido de muros hasta 6,00 m, zanja de agua y electricidad desde el pozo y depósito enterrado de agua potable. Cada tarea corresponde a una partida.',
      [],
      {
        tareas: [...[...PAC_TAREAS, ...ADDED_TAREAS].map(([codigo, texto], i) => t(FASE_PAC, i + 1, texto, codigo)), { id: `${FASE_PAC}-t-led-vigas`, texto: TAREA_LED_VIGAS[1], hecha: false, partida: TAREA_LED_VIGAS[0] }],
        dependencias: ['f01', 'f02'],
        requisitos: ['Permisos aplicables obtenidos', 'Comprobación del fibrocemento/amianto y gestión especializada si corresponde', 'Proyecto validado por el técnico (estructura, cubierta y aberturas)'],
        documentos: [`Presupuesto ${PAC_REF}`],
        avisos: ['La demolición del techo no incluye de forma especificada la retirada de amianto/fibrocemento: requiere aclaración.'],
        // fotos de la propiedad del 21/10/2026: la retirada de la cubierta ha empezado
        estado: 'en curso',
        // previsión de fin indicada por la propiedad (22/10/2026)
        previstoFin: FASE1_FIN,
        seguimiento: [...obs[FASE_PAC], ...SEGUIMIENTO_2026_11_11(), ...SEGUIMIENTO_2026_11_16(), ...SEGUIMIENTO_2026_11_20(), ...SEGUIMIENTO_2026_11_26(), ...SEGUIMIENTO_2026_11_27(), ...SEGUIMIENTO_2026_12_03(), ...SEGUIMIENTO_2026_12_08(), ...SEGUIMIENTO_2026_12_10(), ...SEGUIMIENTO_2026_12_15(), ...SEGUIMIENTO_2026_12_21(), ...SEGUIMIENTO_2026_12_28()],
      }),
    FASE2(),
    fase('f03', '3 · Preparación, protección y desmontajes', 'Retirada de cubiertas y demoliciones conforme al proyecto y secuencia técnica.',
      ['Protecciones', 'Retirada de cubiertas conforme al proyecto', 'Demoliciones según secuencia técnica'], { dependencias: ['f02'] }),
    fase('f04', '4 · Estructura', 'Consolidación de muros, apoyos, huecos y solución de cubierta/volta validada.',
      ['Consolidación de muros', 'Apoyos', 'Huecos', 'Solución de cubierta/volta validada'], { dependencias: ['f03'] }),
    fase('f05', '5 · Envolvente', 'Aislamiento, impermeabilización, cubierta, fachadas y carpinterías exteriores.',
      ['Aislamiento', 'Impermeabilización', 'Cubierta', 'Fachadas', 'Carpinterías exteriores'], { dependencias: ['f04'] }),
    fase('f06', '6 · Instalaciones previas a acabados', 'Electricidad, KNX, Ajax, audio, agua, saneamiento y ventilación; prever conducciones exteriores antes de la solera.',
      ['Electricidad', 'KNX', 'Ajax', 'Audio', 'Agua', 'Saneamiento', 'Ventilación', 'Conducciones exteriores previstas antes de la solera'], { dependencias: ['f05'] }),
    fase('f07', '7 · Distribución y acabados interiores', 'Pavimentos, paredes, baño con dos duchas, celosía, cocina, isla y mobiliario de obra.',
      ['Pavimentos', 'Paredes', 'Baño con dos duchas', 'Celosía', 'Cocina', 'Isla', 'Mobiliario de obra'], { dependencias: ['f06'] }),
    fase('f08', '8 · Exterior', 'Solera en L (frontal A y lateral), porche, drenaje, conservación del algarrobo, mesa y lámpara según referencia.',
      ['Solera en L (frontal A y lateral)', 'Porche de la cristalera', 'Drenaje', 'Conservación del algarrobo', 'Mesa y lámpara según referencia'], { dependencias: ['f06'] }),
    fase('f09', '9 · Equipamiento y puesta en marcha', 'Luminarias, aparatos, sistemas y comprobaciones.',
      ['Luminarias', 'Aparatos', 'Sistemas', 'Comprobaciones'], { dependencias: ['f07', 'f08'] }),
    fase('f10', '10 · Revisión final', 'Incidencias, repasos, documentación y cierre económico.',
      ['Incidencias', 'Repasos', 'Documentación', 'Cierre económico'], { dependencias: ['f09'] }),
    fase(FASE_PENDIENTE, 'Pendiente de asignar', 'Partidas no seleccionadas del presupuesto PAC26-0052 (fosa séptica, cisterna y escalera): fase por asignar hasta confirmar.', [],
      { observaciones: 'Total no seleccionadas: 13.200 € antes de descuentos e IVA (el relleno interior con el alzado de 36 cm pasa a la fase 1).' }),
  ];
}

/** Demolición del techo (PAC-01) dada por pagada (propiedad, 25/10/2026): 1.500 €, sin IVA (se paga desde el extranjero), imputados de la entrega de agosto. */
export const DEMOLICION_PAGADA = 1500;
export const PAGO_DEMOLICION = { id: 'pg-pac01-imputado', fecha: '', importe: DEMOLICION_PAGADA, nota: 'Demolición del techo dada por pagada por la propiedad (25/10/2026): 1.500 €, sin IVA (todos los pagos se hacen desde el extranjero, sin IVA), imputados de la entrega a cuenta de agosto (6.000 €).' };
/** Entregas a cuenta de la obra indicadas por la propiedad (21/10/2026): no van a ninguna partida. */
export const ENTREGAS_CUENTA = (): EntregaCuenta[] => [
  {
    id: 'ac-2026-08', fecha: '', importe: 6000 - DEMOLICION_PAGADA, emisor: '', documento: '', pagado: true,
    nota: `Primera entrega a cuenta de la obra, pagada en agosto de 2026 (día, emisor y justificante sin indicar): 6.000 €, de los que ${DEMOLICION_PAGADA.toLocaleString('es-ES')} € se imputan a la demolición del techo (PAC-01) por indicación de la propiedad (25/10/2026); aquí queda el resto.`,
  },
  {
    id: 'ac-fem26-0031', fecha: '2026-10-19', importe: 3500, emisor: 'Euromed Bat (Narbonne, Francia)', documento: 'Factura FEM26-0031', pagado: true,
    nota: 'A cuenta de la obra, sin partida. Sin IVA (autoliquidación por inversión del sujeto pasivo). El concepto de la factura no corresponde a la obra y va a nombre de una empresa: revisar con el gestor. Pagada: el constructor la da por cobrada en su mensaje de fin de octubre («amb els 3.500 € pagats queden 28.000 €»); fecha del pago sin indicar.',
  },
  {
    id: 'ac-fem26-0032', fecha: '2026-11-11', importe: 10000, emisor: 'Euromed Bat (Narbonne, Francia)', documento: 'Factura FEM26-0032', pagado: true,
    nota: 'A cuenta de la obra, sin partida (indicado por la propiedad: «otra factura para pagar»). Sin IVA (autoliquidación por inversión del sujeto pasivo). Igual que la FEM26-0031, el concepto no corresponde a la obra (mantenimiento del suelo de una nave) y va a nombre de una empresa: revisar con el gestor. Factura del 01/11/2026, pagada el miércoles 11/11/2026 (indicado por la propiedad).',
  },
  {
    id: 'ac-fem26-0034', fecha: '2026-11-27', importe: 8000, emisor: 'Euromed Bat (Narbonne, Francia)', documento: 'Factura FEM26-0034', pagado: true,
    nota: 'A cuenta de la obra, sin partida. Factura del 20/11/2026 por 8.000 €, sin IVA (autoliquidación por inversión del sujeto pasivo). Como las anteriores, el concepto no corresponde a la obra (mantenimiento del suelo de una nave) y va a nombre de una empresa: revisar con el gestor. Pagada el viernes 27/11/2026 (indicado por la propiedad).',
  },
  {
    id: 'ac-eb26-0076', fecha: '2026-12-07', importe: 6500, emisor: 'Ebrebuilding S.C.C.L. (Santa Bàrbara, Tarragona)', documento: 'Factura EB26-0076', pagado: true,
    nota: 'A cuenta de la obra, sin partida. Factura del 07/12/2026: base 6.500 € + IVA 21 % (1.365 €) = 7.865 €. A diferencia de las de Euromed Bat (sin IVA), la emite la constructora española con IVA: se anota la base, que es lo que descuenta de la obra. Pagada con IVA, 7.865 € (indicado por la propiedad el 17/12/2026; fecha del pago sin indicar). Aquí cuentan los 6.500 € de base, que es lo que descuenta de la obra (pactada sin IVA); los 1.365 € de IVA son un coste añadido que no reduce el saldo: confirmar con el constructor que no los descuenta y, con el gestor, si se pueden deducir. La versión recibida el 17/12/2026 cambia el concepto a «Remodelación interior de oficinas» en Sabadell, a nombre de una empresa: no corresponde a la obra, revisar con el gestor.',
  },
  {
    id: 'ac-fem26-0035', fecha: '2026-12-15', importe: 3000, emisor: 'Euromed Bat (Narbonne, Francia)', documento: 'Factura FEM26-0035', pagado: true,
    nota: 'A cuenta de la obra, sin partida. Factura del 15/12/2026 por 3.000 €, sin IVA (autoliquidación por inversión del sujeto pasivo). Concepto «Remodelación de interior de oficinas» en Sabadell, a nombre de una empresa: no corresponde a la obra, revisar con el gestor. Pagada, 3.000 € (indicado por la propiedad el 31/12/2026; fecha del pago sin indicar).',
  },
];

/** Desviación de la cimentación indicada por la propiedad (20/11/2026): +2.000 € sobre los extras (EXT-01), sin IVA. */
export const DESVIACION_CIMENTACION: Cargo = {
  id: 'cargo-desviacion-cimentacion', fecha: '2026-11-20', concepto: 'Desviación en la cimentación (sobre los extras EXT-01)', importe: 2000, proveedor: PAC_PROVEEDOR,
  nota: 'Indicado por la propiedad (20/11/2026): la cimentación ha subido 2.000 € sin IVA. Pedir al constructor el motivo por escrito (más metros, más hormigón o hierro, zapatas más grandes, cuarto técnico más grande…).',
};

/** Cambio en los extras (propiedad, 30/11/2026): fuera la escalera de hormigón (−3.000 €) y dentro XPS y aislamiento (+5.000 €). */
export const CAMBIO_ESCALERA_XPS: Cargo = {
  id: 'cargo-escalera-xps', fecha: '2026-11-30', concepto: 'Cambio en los extras: sin escalera de hormigón (−3.000 €) y con XPS y aislamiento (+5.000 €)', importe: 2000, proveedor: PAC_PROVEEDOR,
  nota: 'Indicado por la propiedad (30/11/2026), sin IVA. Los extras pasan de 26.000 a 28.000 €. Pendiente: qué superficies cubren los 5.000 € (suelo de la casa, caseta, terraza…) y cómo se resuelve la escalera al altell.',
};

/** Cuenta con el constructor (debe): lo pactado según sus mensajes; los pagos son el haber. Sin IVA (indicado por la propiedad). */
export const SEGUNDA_PLANTA: Cargo = {
  id: 'cargo-segunda-planta', fecha: '2026-12-17', concepto: 'Ampliación de los extras: segunda planta (+8.000 €)', importe: 8000, proveedor: PAC_PROVEEDOR,
  nota: 'Indicado por la propiedad (17/12/2026): se añaden 8.000 € para hacer una segunda planta; los extras pasan de 28.000 a 36.000 €. Incluye toda la planta de arriba, sin la escalera (propiedad, 17/12/2026); en el visor, opción de planta alta completa con escalera central. La escalera queda fuera de todos los presupuestos: pendiente de decidir y valorar. IVA sin indicar (el resto de los extras va sin IVA). Pendiente: quién calcula el forjado.',
};

export const CARGOS_CONSTRUCTOR = (): Cargo[] => [
  {
    id: 'cargo-pactado', fecha: '2026-10-29', concepto: 'Trabajos pactados (presupuesto PAC26-0052 y ampliaciones)', importe: 37500, proveedor: PAC_PROVEEDOR,
    nota: 'Según el constructor, con los 3.500 € pagados quedan 28.000 € de lo pactado: 9.500 € pagados + 28.000 € = 37.500 €. Las partidas registradas de esa obra suman 42.400 €: aclarar qué no cuenta.',
  },
  {
    id: 'cargo-extras', fecha: '2026-10-29', concepto: 'Extras pactados (cimentación y muros nuevos, ampliación de 30 cm, escalera, caseta y porche elevado)', importe: 26000, proveedor: PAC_PROVEEDOR,
    nota: 'Sin IVA (propiedad). Pendiente: si incluye los 4.000 € que el constructor añadió al porche con la solera de 6 m.',
  },
  { ...DESVIACION_CIMENTACION },
  { ...CAMBIO_ESCALERA_XPS },
  { ...SEGUNDA_PLANTA },
];

export const AVISO_FASES = 'Secuencia propuesta de planificación, no un calendario de obra aprobado; la secuencia y las fechas las fija el técnico. La sustitución de muros portantes o la retirada de cubierta no son trabajos simples sin secuencia técnica.';

export function seedGestion(): GestionData {
  return {
    decisiones: decisiones(),
    fases: fases(),
    presupuesto: {
      capitulos: capitulos(),
      partidas: partidas().map(sustituir),
      ofertas: ofertas(),
      documentos: [{ id: 'doc-pac26-0052', titulo: `Presupuesto ${PAC_REF}`, referencia: `${PAC_PROVEEDOR} · documento en papel con nota manuscrita`, fecha: PAC_FECHA, nota: 'Oferta recibida, no aceptada ni pagada.' }, { ...DEP_DOCUMENTO }, { ...PEB_DOCUMENTO }, { ...PEB5_DOCUMENTO }, { ...ELE_DOCUMENTO }, { ...ELE_FACTURA_1 }],
      reserva: { importe: null, nota: '', asignaciones: [] },
      aCuenta: ENTREGAS_CUENTA(),
      cargos: CARGOS_CONSTRUCTOR(),
      avisos: [
        'La solera exterior en L no figura valorada en este presupuesto.',
        'Cocina, baño acabado con dos duchas, carpinterías instaladas, equipamiento, domótica, audio y decoración no quedan acreditados como incluidos: costes pendientes.',
      ],
    },
    comentarios: [],
  };
}
