/**
 * Pendientes de la obra: lo que está abierto, quién lo resuelve y con qué prioridad. Lista inicial preparada a
 * partir de la memoria de calidades, las medidas en obra (21/12/2026), las fotos de la obra y el predimensionado
 * orientativo (22/12/2026). El estado y las notas los cambia la propiedad y se guardan solo en este navegador.
 */
export type PendienteQuien = 'Propiedad' | 'Constructor' | 'Técnico' | 'Proveedor';
export type PendienteTema = 'Estructura' | 'Medidas' | 'Obra' | 'Materiales' | 'Diseño' | 'Economía';
export type PendientePrioridad = 'alta' | 'media' | 'baja';
export const PENDIENTE_ESTADOS = ['abierto', 'en curso', 'resuelto'] as const;
export type PendienteEstado = (typeof PENDIENTE_ESTADOS)[number];
export const PENDIENTE_QUIEN: PendienteQuien[] = ['Propiedad', 'Constructor', 'Técnico', 'Proveedor'];
export const PENDIENTE_TEMAS: PendienteTema[] = ['Estructura', 'Medidas', 'Obra', 'Materiales', 'Diseño', 'Economía'];

export interface Pendiente {
  id: string;
  titulo: string;
  detalle: string;
  quien: PendienteQuien;
  tema: PendienteTema;
  prioridad: PendientePrioridad;
  /** fecha en que se abrió (AAAA-MM-DD) */
  desde: string;
}

const p = (id: string, prioridad: PendientePrioridad, tema: PendienteTema, quien: PendienteQuien, desde: string, titulo: string, detalle: string): Pendiente =>
  ({ id, prioridad, tema, quien, desde, titulo, detalle });

export const PENDIENTES: Pendiente[] = [
  // ---- prioridad alta
  p('est-firma', 'alta', 'Estructura', 'Propiedad', '2026-12-22', 'Quién calcula y firma la estructura y la dirección de obra',
    'La estructura (zapatas, pilares, zunchos, forjados) la tiene que calcular y firmar un técnico competente. El predimensionado de la memoria es orientativo y no lo ha revisado nadie.'),
  p('est-jambas', 'alta', 'Estructura', 'Técnico', '2026-12-22', 'Pilares en las jambas del ventanal de 7 m',
    'Cada jamba recibe del orden de 16 t. Un pilar en el hueco del bloque (≈15 × 13 cm, relleno de mortero) va justo. Hace falta un pilar de hormigón armado en cada lado y, probablemente, ensanchar la zapata debajo. Decidirlo antes de hacer el zuncho.'),
  p('est-zuncho', 'alta', 'Estructura', 'Técnico', '2026-12-22', 'Armado y flecha del zuncho del ventanal (40 × 70)',
    'Concretar qué es el «triple armado» (barras y diámetros; orientativo ≈15,6 cm² abajo) y comprobar la flecha: a largo plazo puede llegar a 2–3 cm y el vidrio admite ≈1,5 cm. Holgura en la carpintería o más rigidez.'),
  p('est-terreno', 'alta', 'Estructura', 'Constructor', '2026-12-22', 'Terreno y zapata: quién la dimensionó',
    'No hay estudio geotécnico. Con la zapata de ≈30 × 40 el terreno recibe ≈1,3–1,7 kg/cm². Preguntar con qué dato se dimensionó y si llevaba hormigón de limpieza.'),
  p('obra-relleno', 'alta', 'Obra', 'Constructor', '2026-12-21', 'Relleno bajo la solera: zahorra compactada, no escombro',
    'En las fotos del 21/12 el interior está relleno de piedra grande, trozos de bloque y algún plástico. Bajo la solera: zahorra por capas compactadas, lámina impermeable y solera con mallazo.'),
  p('obra-saneamiento', 'alta', 'Obra', 'Constructor', '2026-12-28', 'Saneamiento: comprobar antes de tapar la zanja',
    'El tubo está tendido en la zanja (fotos del 28/12). Antes de enterrarlo: pendiente continua hacia la fosa (mínimo 2 %), cama y recubrimiento de arena, registros en los cambios de dirección, prueba llenándolo de agua y fotos con el metro para saber por dónde pasa.'),
  p('obra-tubos-dron', 'alta', 'Obra', 'Constructor', '2026-12-28', 'Confirmar con el metro los tubos y las esperas que se ven desde el dron',
    'Marcados en azul en la planta baja a partir de la cenital del dron y de la foto del muro (±0,30 m): tubo de saneamiento a lo largo de la casa (de ≈2,7 m del frontal A junto al algarrobo a ≈2,1 m junto a la caseta), desagüe de la isla (sube dentro de la isla, ≈4,45 · 3,0 m, y baja al saneamiento), tubo del extractor de la isla por el suelo en diagonal hasta la esquina del frontal B con la caseta, tubo vertical y tapón rojo en la solera del porche, y dos esperas de pilar en el muro de la entrada a ≈1,80 y ≈4,65 m de la puerta. Medido por la propiedad (28/12): bajante de la planta alta a 2,44 m del frontal A y 2,88 m del frontal B; tubo del extractor de la isla a 4,33 m de la pared de la sala de máquinas y 2,40 m del frontal B; tubos de luz y riego del algarrobo a 1,56 m del frontal A. Falta medir: el desagüe de la isla (Ø 40, junto al extractor), el recorrido del extractor hasta la esquina, el tubo vertical del porche y las esperas de pilar (≈2,75 y ≈5,60 m de la esquina del algarrobo). Diámetros: el desagüe de la isla es PVC-U DN 40 (leído en el tubo); la bajante y el saneamiento (≈ Ø 110) y el extractor (≈ Ø 125) están estimados comparándolos con él: leer la inscripción de cada tubo y el diámetro de los corrugados de luz y riego. Uniones en T: al pie de la bajante (ramal de Ø 40 que sale del muro) y la del desagüe de la isla; en la foto obra-180 se ve otra T en la zanja que falta situar. Salidas: el saneamiento sale por el muro de la sala de máquinas y el extractor por la esquina del frontal B (punto estimado); medir ambos. Baño de abajo: replantear con el fontanero los desagües previstos del inodoro (Ø 110), el lavabo (Ø 40) y la ducha hasta el saneamiento, y ver si la T de la foto obra-180 es la del baño.'),
  p('obra-pilar-olivo', 'media', 'Obra', 'Constructor', '2026-12-28', 'Qué es la armadura de pilar junto al olivo y el tubo negro del murete',
    'Confirmar si el pilar es del porche o de la pérgola y que su posición coincide con el plano, y para qué es el tubo negro que entra por la esquina del murete (¿agua del pozo?), que debe ir enfundado bajo la solera.'),
  p('obra-arboles', 'alta', 'Obra', 'Constructor', '2026-12-21', 'Troncos del algarrobo y del olivo libres de relleno',
    'Se ha subido el terreno con cascotes cerámicos hasta los troncos. Enterrar el cuello del tronco puede pudrir la corteza: dejar un alcorque libre alrededor de cada uno.'),
  p('med-largo', 'alta', 'Medidas', 'Propiedad', '2026-12-21', '22 cm de diferencia en el largo interior',
    'Medido en obra: 16,15 m (8,00 + 0,90 + 7,25) y, el 28/12, 16,20 m de interior de la planta baja completa. En el modelo: 15,93 m entre bloques (faltan 22–27 cm). Averiguar en qué extremo están (lado del algarrobo o del cuarto técnico) antes de fijar huecos.'),
  p('med-frontal-a', 'alta', 'Medidas', 'Propiedad', '2026-12-21', 'Medidas del frontal A que no cuadran',
    'Medido el 21/12: 1,80 m de la esquina de la chimenea al ventanal y 1,97 m del ventanal a la puerta de la cocina. El 28/12: 1,86 m del ventanal a la pared, puerta de la cocina de 1,98 m de bloque a bloque y 3,16 m de la puerta de la cocina a la pared de la sala de máquinas. Con los huecos del modelo (3,00 + 2,00 + 7,00) no cuadra: confirmar si 1,97/1,98 es el ancho de la puerta o el tramo entre el ventanal y la puerta y el ancho del ventanal, para rehacer el frontal A.'),
  p('mat-lamina', 'alta', 'Obra', 'Constructor', '2026-12-03', 'Lámina bajo la solera e impermeabilización de la franja interior del muro',
    'Antes de hormigonar la solera de la casa (memoria, «Lo más urgente»).'),
  // ---- prioridad media
  p('obra-mortero-pilares', 'media', 'Obra', 'Constructor', '2026-12-22', 'Relleno de los pilares en el hueco del bloque',
    'Cada 5 bloques se hace un pilar con mortero y hierro. Comprobar que el mortero es fluido (grout) y se compacta para que no queden huecos; el microhormigón es mejor.'),
  p('mat-globalfix', 'media', 'Materiales', 'Proveedor', '2026-12-21', 'Ficha técnica del adhesivo Globalfix (Ecolanic) para el XPS',
    'Es un adhesivo de cerámica: confirmar en su ficha que sirve para pegar XPS.'),
  p('mat-xps-proteccion', 'media', 'Obra', 'Constructor', '2026-12-21', 'Protección del XPS del zócalo',
    'Lo enterrado necesita impermeabilización o lámina de drenaje; lo que quede a la vista, malla y mortero (el sol degrada el XPS).'),
  p('mat-xps-grosor', 'media', 'Materiales', 'Constructor', '2026-12-03', 'Superficie y grosor del XPS (+5.000 €)',
    'Casa, caseta y porche; 50–60 mm si va suelo radiante (memoria).'),
  p('mat-vigueta', 'media', 'Materiales', 'Constructor', '2026-12-03', 'Vigueta de la cubierta y revoltón terracota visto',
    'Pedir la ficha (autorización de uso) de la vigueta para ≈6 kN/m² y confirmar que el techo es de revoltón terracota visto, no de bovedilla plana como en la caseta.'),
  p('mat-aislamiento-cubierta', 'media', 'Economía', 'Propiedad', '2026-12-03', 'Aislamiento de la cubierta plana',
    'No está en ningún presupuesto y es lo más importante de aislar (recomendado XPS de 6–8 cm en cubierta invertida).'),
  p('est-armado-horizontal', 'media', 'Estructura', 'Constructor', '2026-12-21', 'Armadura horizontal y zuncho de coronación',
    'No se ve en las fotos: preguntar si llevan armadura entre hiladas y cuándo se hace el cinturón de coronación (PAC-04), atado al zuncho del ventanal.'),
  p('obra-coronacion', 'media', 'Obra', 'Constructor', '2026-12-03', 'Tapar la coronación de los muros cuando llueva',
    'Hasta hacer el cinturón (memoria).'),
  p('est-vigas-madera', 'media', 'Estructura', 'Técnico', '2026-12-22', 'Vigas de madera de la planta alta',
    'Orientativo: ≈10 × 28–30 cm cada 60 cm (C24) para ≈5,6 m de luz. Confirmar escuadría, separación y anclaje al muro.'),
  p('dis-escalera', 'media', 'Diseño', 'Propiedad', '2026-11-30', 'Escalera a la planta alta',
    'La de hormigón se quitó de los extras: definir modelo y proveedor de la escalera.'),
  p('eco-factura-ele', 'media', 'Economía', 'Propiedad', '2026-12-20', 'Pagar la factura 021/026 del electricista',
    'Primera factura de la acometida (09/11/2026): base 3.365 € + IVA. Registrada como pendiente de pago en «Economía de la obra».'),
  // ---- prioridad baja
  p('dis-porche-pendiente', 'baja', 'Diseño', 'Propiedad', '2026-12-21', 'Pendiente del suelo del porche',
    'Propuesta: 2 % hacia la canaleta exterior (entre 1,5 y 2,5 %), rejilla junto a la fachada si no hay escalón. Decidir y anotarlo en la memoria.'),
  p('med-focos-entrada', 'baja', 'Medidas', 'Propiedad', '2026-12-22', 'Comprobar los 7,40 m de la esquina a la puerta de entrada',
    'Los 10 focos de suelo de la entrada van a 0,40 m de cada lado de la puerta y desde ahí cada 1,80 m, con las dos esquinas a 1,60 m. Desde la esquina del algarrobo: 1,60 · 3,40 · 5,20 · 7,00 | puerta | 8,70 · 10,50 · 12,30 · 14,10 · 15,90 · 17,70 m. Cuadra si la pared del algarrobo mide 7,40 m y de la puerta a la pared del final hay 11,00 m. Marcarlos en obra antes de hormigonar la solera.'),
];
