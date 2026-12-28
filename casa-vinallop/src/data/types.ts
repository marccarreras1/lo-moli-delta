/**
 * Tipos del modelo de datos único.
 *
 * Sistema de coordenadas (planta): metros. Origen en la esquina superior
 * izquierda del boceto; X crece hacia la derecha del papel e Y hacia abajo.
 * El modelo 3D usa (x, altura, y): vista desde arriba se lee igual que el
 * papel, sin giros ni reflejos.
 */

export type Vec2 = [number, number];

/**
 * confirmado = decisión o medida indicada por la propiedad · documentado = figura escrita en una
 * fuente (boceto) · interpretado = medido o deducido de un dibujo o foto · propuesto = decisión de
 * diseño pendiente de validar · pendiente = falta o no se distingue. Nada está comprobado en obra.
 */
export type DataStatus = 'confirmado' | 'documentado' | 'interpretado' | 'propuesto' | 'pendiente';

export interface Source {
  id: string;
  label: string;
  /** referencia de trabajo (fotografía) asociada, si existe */
  referenceId?: string;
  detail?: string;
}

export interface Measure {
  id: string;
  label: string;
  value: number | null;
  unit: 'm' | 'm²' | '°' | 'ud';
  /** decimales con los que se transcribió (no mostrar más precisión) */
  decimals: number;
  sourceId: string;
  status: DataStatus;
  note?: string;
}

export type FacadeId = string;

export interface Level {
  id: string;
  name: string;
  /** cota del suelo terminado del nivel (m) */
  elevation: number;
  wallHeight: number;
  elevationStatus?: DataStatus;
}

/** Forjado que sostiene un nivel (se dibuja bajo su cota). */
export interface Slab {
  id: string;
  levelId: string;
  polygon: Vec2[];
  thickness: number;
  /** cara inferior vista: revoltón cerámico entre vigas */
  ceiling?: 'revolton';
  /** chapa metálica en el color de la carpintería (pasarela) */
  material?: 'metal';
  status: DataStatus;
  sourceId: string;
  note?: string;
}

/** Escalera recta entre dos niveles. `up` = sentido de subida en planta. */
export interface Stair {
  id: string;
  fromLevel: string;
  toLevel: string;
  rect: [number, number, number, number];
  up: '+x' | '-x' | '+y' | '-y';
  /** estado del sentido de subida */
  upStatus?: DataStatus;
  /** tramo final con peldaños compensados (triángulo del boceto), en metros */
  winderEnd?: number;
  /** a partir de esta coordenada del tramo los peldaños vuelan sobre una losa escalonada y queda hueco debajo (p. ej. cocina bajo la escalera) */
  openUnderFrom?: number;
  /** el último peldaño desembarca a ras del forjado de llegada: dentro de la huella hay `risers − 1` huellas */
  topFlush?: boolean;
  /**
   * escalera de caracol: `rect` es el cuadrado que la contiene (centro = eje del caracol). `inicio` es el ángulo en planta
   * del borde del primer peldaño (0° = +x, 90° = +y) y `giro`, los grados que recorre hasta el último (positivo = de +x hacia +y).
   */
  caracol?: { inicio: number; giro: number };
  /** zona sin forjado sobre la escalera en el nivel de llegada (por defecto, todo `rect`) */
  huecoLlegada?: [number, number, number, number];
  risers: number;
  status: DataStatus;
  sourceId: string;
  note?: string;
}

/** Trazo del boceto que todavía no se interpreta: se dibuja tal cual, marcado como pendiente. */
export interface Trace {
  id: string;
  levelId: string;
  label: string;
  /** pendiente = trazo sin interpretar (por defecto) · nota = anotación ya resuelta · obra = lo que se ve hecho en obra (tubos, pilares) */
  kind?: 'pendiente' | 'nota' | 'obra';
  /** solo en obra: T = unión en T (un punto) · salida = por dónde sale el tubo (dos puntos, flecha hacia el segundo) */
  marca?: 'T' | 'salida';
  /** solo en obra: dónde va el rótulo si en su sitio tapa otra cosa */
  labelAt?: Vec2;
  /** solo en obra: aún no está hecho, es lo previsto (trazo discontinuo) */
  propuesto?: boolean;
  points?: Vec2[];
  closed?: boolean;
  circle?: { c: Vec2; r: number };
  /** marca «×» puntual */
  cross?: Vec2;
  sourceId: string;
  note: string;
}

/** Barandilla sobre el suelo de un nivel (p. ej. el borde del altell hacia la doble altura). */
/** variante de planta: lo que se añade, se sustituye (mismo id) o se quita respecto a la casa base */
export interface PlantaVariante {
  walls: Wall[]; openings: Opening[]; rooms: Room[]; slabs: Slab[]; railings: Railing[]; views: CameraPreset[];
  stairs?: Stair[];
  pendants?: PendantGroup[];
  /** anotaciones de la variante (p. ej. una bajante) */
  traces?: Trace[];
  /** ids que se quitan (muros, huecos, estancias, forjados, barandillas, trazos y muebles) */
  quitar: string[];
  note: string;
}

export interface Railing {
  id: string;
  levelId: string;
  label: string;
  points: Vec2[];
  height: number;
  /** vidrio = paño de cristal continuo · barrotes = barrotes verticales cada `spacing` */
  material: 'vidrio' | 'barrotes';
  /** separación entre barrotes */
  spacing: number;
  /** color de la carpintería (azul humo) en lugar del metal */
  color?: 'carpinteria';
  /** cota de la base sobre el nivel en el primer y el último punto (barandillas inclinadas de escalera) */
  rise?: [number, number];
  status: DataStatus;
  sourceId: string;
  note?: string;
}

/** Lo que se lee literalmente en una fuente y cómo se interpreta. */
export interface Reading {
  sourceId: string;
  read: string;
  interpreted: string;
}

export interface Wall {
  id: string;
  levelId: string;
  a: Vec2;
  b: Vec2;
  thickness: number;
  height: number;
  kind: 'exterior' | 'tabique';
  /** prolongación del eje en cada extremo (resolución de esquinas) */
  ext?: [number, number];
  facade?: FacadeId;
  status: DataStatus;
  sourceId: string;
  /** el muro empieza a esta altura sobre su nivel (p. ej. el frente del escalón de cubierta) */
  base?: number;
  /** tramo del muro (s0–s1 a lo largo del eje) que se corona más bajo, a `height` sobre su nivel */
  tope?: { s0: number; s1: number; height: number };
}

/** paso = hueco de paso sin puerta ni carpintería */
export type OpeningKind = 'puerta' | 'ventana' | 'cristalera' | 'paso';
export type OpeningSystem = 'abatible' | 'corredera' | 'plegable' | 'fijo';

export interface Opening {
  id: string;
  label: string;
  wallId: string;
  kind: OpeningKind;
  /** distancia desde el extremo `a` del eje del muro hasta el inicio del hueco */
  offset: number;
  width: number;
  sill: number;
  height: number;
  /** carpintería: null = sistema no definido (no se anima) */
  system: { type: OpeningSystem; leaves: number; status: DataStatus } | null;
  /** abatibles: bisagra en el inicio/fin del hueco y sentido (+1 hacia la normal (-dy, dx) del muro) */
  swing?: { hinge: 'inicio' | 'fin'; dir: 1 | -1 };
  /** puerta de entrada principal (admite la variante de hoja de tablones y el volumen saliente) */
  entrance?: boolean;
  /**
   * abertura alternativa: solo aparece si la variante la activa («ventanal-7» / «ventanal-9» según
   * la opción de ventanal; el resto, si su clave está en las aberturas activas)
   */
  variantKey?: string;
  /** color propio de la carpintería (p. ej. puertas de madera o metálicas del estado actual) */
  finishColor?: string;
  /** contraventanas de madera por la cara exterior (abiertas contra la fachada) */
  shutters?: boolean;
  /** puerta con hoja de vidrio en marco fino (mate = translúcido, para baños) */
  glazed?: 'transparente' | 'mate';
  status: DataStatus;
  sourceId: string;
  note?: string;
}

export interface Room {
  id: string;
  levelId: string;
  name: string;
  /** polígono por la cara interior de los muros */
  polygon: Vec2[];
  openTo?: string[];
  status: DataStatus;
  sourceId: string;
  /** superficie transcrita de una fuente (se muestra junto a la calculada) */
  documentedArea?: { value: number; decimals: number; sourceId: string };
  note?: string;
}

export type FurnitureType =
  | 'cama' | 'mesita' | 'armario' | 'sofa' | 'mesa' | 'silla' | 'mesa-centro'
  | 'butaca' | 'alfombra' | 'encimera' | 'nevera' | 'inodoro' | 'lavabo' | 'ducha' | 'banera' | 'banco'
  | 'sofa-l' | 'isla' | 'estufa' | 'chimenea-obra' | 'mesa-redonda'
  | 'taburete' | 'mesa-exterior' | 'silla-exterior' | 'maceta' | 'farola' | 'aplique' | 'jarron' | 'balda' | 'vinoteca' | 'banco-trabajo';

/** Módulo de una cocina lineal (de izquierda a derecha según el eje del mueble). */
export interface KitchenModule {
  kind: 'fregadero' | 'lavavajillas' | 'placa-horno' | 'frigorifico' | 'cajones' | 'puertas';
  w: number;
  /** placa-horno: medida de la placa (ancho a lo largo del mueble × fondo, m) si está decidida */
  placa?: [number, number];
}

export interface Furniture {
  id: string;
  type: FurnitureType;
  /** altura de la cara superior de la cubierta sobre el suelo del mueble (salidas de humos); la calcula la resolución */
  techo?: number;
  label: string;
  roomId: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  /** grados; 0 = frente hacia +Y (abajo del papel) */
  rot: number;
  status?: DataStatus;
  note?: string;
  /** color propio (p. ej. un mueble de otra madera); si no, el acabado «madera» activo */
  color?: string;
  /** armario abierto, sin puertas (se ven las baldas) */
  open?: boolean;
  /** cocina lineal: módulos bajo encimera */
  modules?: KitchenModule[];
  /** cocina bajo la escalera: sin salpicadero ni balda encima */
  underStair?: boolean;
  /** solo aparece con esa opción de diseño (p. ej. estufa o chimenea de obra) */
  /** se muestra solo con estas opciones (una lista admite cualquiera de sus valores) */
  onlyIf?: { chimenea?: 'estufa' | 'obra'; mesaComedor?: MesaComedor | MesaComedor[]; salon?: 'sofa-l' | 'enfrentados'; plantaAlta?: PlantaAlta | PlantaAlta[] };
}

export type RoofType = 'dos-aguas' | 'un-agua' | 'un-agua-teja' | 'plana' | 'plana-peto';

export interface RoofOption {
  type: RoofType;
  label: string;
  pitchDeg: number;
  overhang: number;
  thickness: number;
  status: DataStatus;
  note: string;
  sourceId?: string;
  /** altura del peto perimetral (0 = sin peto) */
  parapet?: number;
  /**
   * cubierta a un agua con aleros a distinta altura: cota de la cara superior del faldón en el borde
   * exterior del frontal A (y0) y del frontal B (y1). Los muros exteriores bajan hasta el alero bajo y
   * se cierran con hastiales; el techo interior sigue la pendiente.
   */
  eaves?: { y0: number; y1: number };
  /** acabado de teja cerámica (piezas curvas) */
  tiles?: boolean;
  /** acabado interior bajo la cubierta */
  ceiling?: { type: 'vuelta-catalana'; spacing: number; rise: number; status: DataStatus; note: string };
}

/**
 * Faldón de cubierta inclinada sobre un volumen (estado actual: cubiertas a un agua
 * escalonadas). Alto en y0 y bajo en y1; sobre los muros laterales se cierran hastiales.
 */
export interface RoofSegment {
  id: string;
  label: string;
  /** [x0, y0, x1, y1] en planta, por la cara exterior de los muros */
  rect: [number, number, number, number];
  /** altura del alero en y0 y en y1 */
  hy0: number;
  hy1: number;
  overhang: number;
  /** espesor de los muros que reciben los hastiales (0,30 m si no se indica) */
  gableThickness?: number;
  material: 'fibrocemento' | 'losa';
  status: DataStatus;
  sourceId: string;
  note?: string;
}

/** Entorno de la parcela, aproximado a partir de fotografías (no es un levantamiento). */
export interface Site {
  status: DataStatus;
  sourceId: string;
  note: string;
  /** color del terreno */
  ground: string;
  /** olivar en retícula aproximada; se deja libre la zona `clear` alrededor de la casa */
  olives: {
    spacing: number; extent: number; clear: [number, number, number, number]; seed: number;
    /** olivos reales (de la foto de dron): [x, y, diámetro de copa]; dentro de `zonaFoto` sustituyen a la retícula */
    fijos?: [number, number, number][];
    zonaFoto?: Vec2[];
  };
  /** medido: posición tomada en el terreno por la propiedad (si no, aproximada sobre fotos) */
  trees: { id: string; label: string; c: Vec2; r: number; h: number; note: string; medido?: boolean; kind?: 'algarrobo' | 'olivo'; trunk?: { r: number; h: number; viejo?: boolean };
    /** límites medidos de la copa en planta (coordenadas del proyecto): la copa no pasa de esas líneas */
    copa?: { xMin?: number; xMax?: number; yMin?: number; yMax?: number } }[];
  pavements: { id: string; label: string; rect: [number, number, number, number]; note: string; firme?: 'hormigon' | 'grava' }[];
  /** entrada de la finca y camino de acceso hasta la casa (eje del camino, de la casa a la entrada) */
  acceso?: { entrada: Vec2; anchoEntrada: number; camino: Vec2[]; anchoCamino: number; status: DataStatus; note: string;
    /** camino agrícola por fuera del lindero, desde la puerta */
    exterior?: Vec2[];
    /** vallas metálicas móviles junto a la puerta, por fuera (número de tramos de ≈2,4 m) */
    vallasMoviles?: number;
    /** esquina del lindero junto a la puerta: de ese lado no va pared seca */
    esquina?: Vec2 };
  /** lindero de la finca (Catastro): el olivar llena la parcela y el 3D marca el límite */
  parcela?: { poligono: Vec2[]; area: number; status: DataStatus; note: string };
  /** huella del edificio en el Catastro, antes de la reforma (referencia en planta) */
  edificioCatastro?: { poligono: Vec2[]; area: number; note: string };
}

/** Pavimento exterior (solera) con juntas y, si hace falta, una zona permeable alrededor de un árbol. */
export interface OutdoorPavement {
  id: string;
  label: string;
  rect: [number, number, number, number];
  /** separación de juntas (m) */
  joints: number;
  /** cara superior sobre el terreno (solera elevada con escalón en el borde); 0 si va a ras */
  top?: number;
  /** zona sin pavimentar (alcorque) */
  permeable?: { c: Vec2; r: number };
  /** alcorques interiores (árboles que quedan dentro de la solera, sin tocar su borde) */
  pits?: { c: Vec2; r: number }[];
  status: DataStatus;
  note: string;
}

/** Elementos exteriores del proyecto (comedor bajo el algarrobo). */
export type GardenSpeciesId = 'lavanda' | 'stipa' | 'gaura' | 'verbena' | 'agapanto' | 'perovskia';
export interface GardenSpecies {
  id: GardenSpeciesId;
  label: string;
  /** altura y diámetro de la mata adulta (m) */
  h: number;
  d: number;
  /** franja preferida: 0 = junto a la fachada y los caminos, 1 = al fondo, hacia los olivos */
  band: number;
  color: string;
}

export interface Outdoor {
  pavements: OutdoorPavement[];
  furniture: Furniture[];
  /** puntos de luz exterior (farolas con soporte propio) */
  lights: { id: string; c: Vec2; h: number; status: DataStatus; note: string }[];
  /** lámpara de cúpula metálica oscura sobre la mesa (referencia 11) */
  domeLamp?: {
    c: Vec2;
    /** cota del borde inferior de la cúpula */
    bottom: number;
    diameter: number;
    /** anclaje en una rama del algarrobo (posición y cota aproximadas, sin resolver) */
    treeAnchor: { c: Vec2; h: number };
    /** pie independiente: posición del poste */
    post: Vec2;
    status: DataStatus;
    note: string;
  };
  /** porches (pérgola de vigas de madera sobre pilares de obra, cubierta de cañizo) */
  /** volúmenes anexos de una planta (p. ej. cuarto técnico con acceso exterior) */
  annexes?: {
    id: string;
    label: string;
    /** [x0, y0, x1, y1] por las caras exteriores */
    rect: [number, number, number, number];
    height: number;
    wall: number;
    /** puerta exterior: fachada ('y0' | 'y1' | 'x0' | 'x1'), centro sobre esa fachada y medidas */
    /** sill: altura del umbral sobre el terreno (0 si se omite) */
    door: { side: 'y0' | 'y1' | 'x0' | 'x1'; at: number; width: number; height: number; sill?: number };
    /** cubierta transitable: peto perimetral (no contra la casa) con un hueco opcional en la cara x0 (llegada de los escalones) */
    terrace?: { parapet: number; gap?: [number, number]; label: string; status: DataStatus };
    /** tapas de registro en el suelo interior (p. ej. acceso a un aljibe o fosa) */
    /** tapas de registro (cuadradas) o desagües (round: tubo redondo; short: rótulo corto en planta) */
    hatches?: { id: string; label: string; c: Vec2; size: number; status: DataStatus; note: string; round?: boolean; short?: string }[];
    status: DataStatus;
    note: string;
  }[];
  /** cadenas de lluvia: bajante decorativa de tejas curvas en zigzag empotradas en una fachada; el agua cae de teja en teja */
  rainChains?: {
    id: string;
    label: string;
    /** cara de fachada: x = cte (a lo largo de y) o y = cte (a lo largo de x) */
    face: { axis: 'x' | 'y'; at: number; outward: 1 | -1 };
    /** coordenada a lo largo de la fachada (eje de la cadena) */
    at: number;
    /** cota de la gárgola (salida de la cubierta) */
    top: number;
    /** largo de cada teja, separación vertical entre tejas e inclinación (rad) */
    tile: number;
    pitch: number;
    tilt: number;
    /** arqueta al pie con rejilla (lado del cuadrado) */
    basin: number;
    /** tubo enterrado desde la arqueta hasta el depósito (punto de llegada en planta) */
    pipeTo?: { at: Vec2; label: string };
    status: DataStatus;
    note: string;
  }[];
  /** escalones volados empotrados en una fachada, en zigzag (escalera de pasos alternos de estilo ibicenco) */
  wallSteps?: {
    id: string;
    label: string;
    /** cara de fachada: x = cte (a lo largo de y) o y = cte (a lo largo de x) */
    face: { axis: 'x' | 'y'; at: number; outward: 1 | -1 };
    /** coordenada a lo largo de la fachada del primer escalón y sentido de avance */
    start: number;
    dir: 1 | -1;
    /** altura de llegada (cubierta) y número de pisadas */
    top: number;
    steps: number;
    /** avance horizontal por pisada, vuelo, ancho y canto de cada pieza */
    run: number;
    projection: number;
    width: number;
    thickness: number;
    status: DataStatus;
    note: string;
  }[];
  /** jardín seco (xerojardinería) con caminos de losas */
  garden?: {
    id: string;
    label: string;
    /** [x0, y0, x1, y1] en planta */
    rect: [number, number, number, number];
    /** caminos de losas de hormigón: eje x, ancho de losa, desde y0 hasta y1 */
    paths: { id: string; label: string; x: number; width: number; y0: number; y1: number; slab: number; gap: number }[];
    /** zonas sin plantas (soleras u otros usos dentro del jardín): [x0, y0, x1, y1] */
    clearings?: [number, number, number, number][];
    /** especies (las plantas se reparten por la superficie con un generador determinista) */
    species: GardenSpecies[];
    status: DataStatus;
    note: string;
  };
  porches?: {
    id: string;
    label: string;
    /** [x0, y0, x1, y1] en planta; el lado `wallSide` apoya en la fachada */
    rect: [number, number, number, number];
    wallSide: 'y0' | 'y1';
    /** cota inferior de las vigas junto a la fachada y en el frente */
    hWall: number;
    hFront: number;
    posts: Vec2[];
    postSize: number;
    status: DataStatus;
    note: string;
  }[];
  /** depósitos enterrados (cilindro horizontal): solo asoman la boca de hombre y el venteo */
  tanks?: {
    id: string;
    label: string;
    /** centro en planta */
    c: Vec2;
    /** eje del cilindro: 'x' o 'y' */
    axis: 'x' | 'y';
    diameter: number;
    length: number;
    /** capacidad en litros */
    capacity: number;
    /** diámetro de la boca de hombre */
    manhole: number;
    /** tierra sobre la generatriz superior (m) */
    cover: number;
    status: DataStatus;
    note: string;
  }[];
  /** propuesta de evacuación: canaleta lineal (tramos) */
  drains?: { id: string; a: Vec2; b: Vec2; status: DataStatus; note: string }[];
}

/** Grupo de lámparas colgantes en una ubicación candidata. */
export interface PendantGroup {
  id: string;
  location: 'isla' | 'salon';
  label: string;
  points: Vec2[];
  /** cota de la parte baja de las lámparas sobre el suelo */
  bottom: number;
  status: DataStatus;
  note: string;
}

/** Contraste de una dimensión entre fuentes (no se elige ninguna sin validación). */
export interface DimensionCheck {
  label: string;
  items: { source: string; value: string }[];
  status: DataStatus;
  note: string;
}

/** Referencia visual de diseño (no es geometría ni textura). */
export interface DesignReference {
  id: string;
  space: string;
  url: string;
  /** qué se ha tomado de ella y cómo */
  use: string;
  /** si se ha podido abrir desde este entorno */
  consulted: boolean;
  /** número de la imagen aportada por la propiedad (no se publica) */
  refNo?: string;
  /** vistas preparadas donde se aplica */
  views?: string[];
}

/** Definición completa de un proyecto (Casa Vinallop o modelo de prueba). */
export interface ProjectData {
  id: string;
  name: string;
  /** true = geometría ficticia para probar la interfaz */
  isTest: boolean;
  version: string;
  levels: Level[];
  walls: Wall[];
  openings: Opening[];
  rooms: Room[];
  furniture: Furniture[];
  slabs: Slab[];
  stairs: Stair[];
  traces: Trace[];
  readings: Reading[];
  /** discrepancias detectadas entre fuentes */
  discrepancies: string[];
  /** preguntas abiertas que pueden cambiar la geometría */
  questions: string[];
  /** alternativas de cubierta permitidas (la primera es la base) */
  roofOptions: RoofOption[];
  measures: Measure[];
  sources: Source[];
  /** null = orientación no establecida */
  northDeg: number | null;
  /** situación (grados decimales, WGS84) para el estudio solar */
  situacion?: { lat: number; lon: number; nota: string };
  /** opción de bajar la zona del comedor: desde x (planta) la cubierta corona a `top` sobre el terreno */
  /** escalón de la zona de comedor: desde x la casa corona a `top` (sobre el terreno); `libre`: altura interior hasta la cara inferior de la cubierta */
  escalonComedor?: { x: number; top: number; libre?: number; note: string };
  /** planta alta completa (opción): lo que se añade y lo que se quita respecto al altell */
  plantaCompleta?: PlantaVariante;
  /** planta alta con hueco a doble altura y pasarela metálica (opción) */
  plantaPasarela?: PlantaVariante;
  /** dos plantas completas con la escalera en el centro de la casa (opción) */
  plantaCentral?: PlantaVariante;
  plantaCaracol?: PlantaVariante;
  /** fachadas identificadas: id → nombre visible */
  facades: Record<string, string>;
  notices: string[];
  /** cubiertas inclinadas por volúmenes; si existen, sustituyen a `roofOptions` */
  roofSegments?: RoofSegment[];
  railings?: Railing[];
  site?: Site;
  outdoor?: Outdoor;
  pendants?: PendantGroup[];
  /** vistas preparadas (posiciones fijas) */
  views?: CameraPreset[];
  checks?: DimensionCheck[];
  references?: DesignReference[];
  /** fase de la casa que representa (solo Casa Vinallop) */
  phase?: 'actual' | 'reforma';
  /** plan de iluminación (propuesta) */
  lighting?: LightingPlan;
}

/** Proyecto resuelto con una variante aplicada. */
/** Alternativas de diseño que se comparan desde la misma cámara (no borran lo confirmado). */
export interface DesignOptions {
  /** separación de ducha: A = celosía fina geométrica · B = celosía de huecos cuadrados */
  celosia: 'A' | 'B';
  /** lámparas colgantes cerámicas: A = siluetas variadas en tonos de barro · B = terracota clara, más ligeras */
  lamparas: 'A' | 'B';
  lamparasUbicacion: 'isla' | 'salon';
  /** hoja de la puerta de entrada */
  puertaEntrada: 'verde-gris' | 'tablones';
  /** pequeño volumen saliente en la entrada (variante) */
  entradaSaliente: boolean;
  /** ventanal del frontal A: 7 m (bocetos) o 9 m (solicitado y presupuestado, pendiente de cálculo) */
  ventanal: '7' | '9';
  /** aberturas adicionales activas (claves de variante) */
  aberturas: string[];
  /** suspensión de la lámpara del comedor exterior: colgada del algarrobo o con soporte propio */
  lamparaExterior: 'arbol' | 'soporte';
  /** fuego del salón: estufa redonda del boceto o chimenea de obra contra el lateral (variante) */
  chimenea: 'estufa' | 'obra';
  /** mesa de comedor interior: rectangular de 120 × 80 o redonda de Ø 0,90 (variante) */
  mesaComedor: MesaComedor;
  /** salón: sofá de obra en L (boceto) o dos sofás enfrentados en el centro con el comedor en el rincón (variante) */
  salon: 'sofa-l' | 'enfrentados';
  /** zona de comedor: con la casa entera a 6 m (doble altura) o bajada a 4 m (propuesta de la propiedad) */
  alturaComedor: 'alta' | 'baja';
  /** planta alta: solo el altell sobre dormitorio y baño (con doble altura en la zona de día) o planta completa (propuesta) */
  plantaAlta: PlantaAlta;
}

export const EXTRA_OPENINGS: { key: string; label: string }[] = [
  { key: 'acceso-comedor', label: 'Puerta acristalada al comedor exterior' },
  { key: 'ventilacion-cruzada', label: 'Ventana del comedor (ventilación cruzada)' },
  { key: 'ventana-dormitorio', label: 'Ventana y contraventana en el dormitorio' },
  { key: 'ventana-bano', label: 'Ventana alta del baño y extracción' },
  { key: 'ventanas-altell', label: 'Dos ventanas en el altell' },
  { key: 'ventana-cocina', label: 'Ventana alta sobre la cocina' },
  { key: 'ventanas-altas', label: 'Ventanas altas en la doble altura' },
  { key: 'ventana-algarrobo', label: 'Ventana al algarrobo (lateral derecho)' },
];

/** propuesta de ventanas completa: fachada sur-suroeste, doble altura, baño, altell y vista al algarrobo */
export const PROPUESTA_VENTANAS = ['ventilacion-cruzada', 'ventana-dormitorio', 'ventana-bano', 'ventanas-altell', 'ventana-cocina', 'ventanas-altas', 'ventana-algarrobo'];

/** mesa de comedor del interior; «ninguna» la quita (con sus sillas) */
export type MesaComedor = 'rectangular' | 'redonda' | 'ninguna';

export type PlantaAlta = 'altell' | 'completa' | 'pasarela' | 'central' | 'caracol';

export const DEFAULT_OPTIONS: DesignOptions = { celosia: 'A', lamparas: 'A', lamparasUbicacion: 'isla', puertaEntrada: 'tablones', entradaSaliente: false, ventanal: '7', aberturas: [], lamparaExterior: 'arbol', chimenea: 'estufa', mesaComedor: 'rectangular', salon: 'sofa-l', alturaComedor: 'alta', plantaAlta: 'altell' };

export interface Layout extends ProjectData {
  options: DesignOptions;
  roof: RoofOption | null;
  /** coronación de los muros exteriores (m) */
  topHeight: number;
  /** escalón de cubierta: a partir de x la casa corona a `top` (sobre el terreno) en lugar de a topHeight */
  escalon?: { x: number; top: number };
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

/** Plan de iluminación (propuesta): LED en las vigas de la volta y puntos de luz interiores y exteriores. */
export type LightKind = 'pincho-arbol' | 'baliza-camino' | 'baliza-escalera' | 'aplique' | 'colgante' | 'tira' | 'rasante' | 'estanca' | 'empotrable-suelo';
export interface LightPoint {
  id: string;
  label: string;
  /** zona del plan (agrupa en la leyenda y en los circuitos) */
  zone: string;
  kind: LightKind;
  /** posición en planta y cota sobre el terreno */
  c: Vec2;
  z: number;
  /** otro extremo (tiras) */
  b?: Vec2;
  /** cota a la que apunta (focos hacia arriba: copa del árbol, cañizo, pared) */
  aim?: number;
  watts: number;
}
/** circuito de alumbrado propuesto: agrupa zonas del plan (y tramos de LED de vigas) bajo un mismo mando */
export interface LightCircuit {
  id: string;
  label: string;
  /** zonas de los puntos (`LightPoint.zone`) y de los tramos de vigas (`beamLeds.zones[].zone`) */
  zones: string[];
  /** cómo se enciende (escena KNX, regulación, sensor…) */
  control: string;
  exterior?: boolean;
  note?: string;
}
export interface LightingPlan {
  /** tira LED en la cara lateral de cada viga, luz hacia la bóveda; `zones` reparte las vigas por tramos en X */
  beamLeds: { sides: 1 | 2; wattsPerM: number; kelvin: number; note: string; zones?: { zone: string; x0: number; x1: number }[] };
  points: LightPoint[];
  circuits?: LightCircuit[];
  status: DataStatus;
  note: string;
}

export interface CameraPreset {
  id: string;
  label: string;
  group: 'exterior' | 'interior' | 'planta';
  /** [x, y_planta, altura] */
  position: [number, number, number];
  target: [number, number, number];
  eyeLevel?: boolean;
  roomId?: string;
  /** cota del nivel de la estancia: la altura de ojos se suma a ella */
  elevation?: number;
  /** posición fija (no se aleja para encuadrar toda la casa) */
  fixed?: boolean;
  /** campo visual propio */
  fov?: number;
  /** vista de sección: activa el corte longitudinal */
  section?: boolean;
  /** vista sin cubierta */
  hideRoof?: boolean;
  /** interiores: vista cenital 3D de la planta cortada (sin techos), con órbita, desplazamiento y zoom */
  topDown?: boolean;
  /** ambiente con el que se abre la vista (p. ej. escenas de noche) */
  ambience?: 'dia' | 'tarde' | 'noche';
}

export interface Finish {
  id: string;
  label: string;
  color: string;
  roughness: number;
}

export type FinishSlot = 'fachada' | 'paredes' | 'suelo' | 'carpinteria' | 'madera' | 'cubierta' | 'textiles' | 'boveda' | 'vigas' | 'encimera';
export type FinishSelection = Record<FinishSlot, string>;

export interface FinishPreset {
  id: string;
  label: string;
  selection: FinishSelection;
}
