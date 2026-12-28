"""
Prepara las imágenes de la sección «Referencias» para PUBLICAR con la web (autorizado por la propiedad
el 14/10/2026). Los originales NO se guardan en el repositorio: el script los lee de la carpeta de archivos
aportados por la propiedad y escribe las versiones publicables en <salida>/referencias. Desde el 18/10/2026 (decisión
de la propiedad, para que se vean en lomolideldelta.com, que se compila desde el repositorio privado) la salida es
`public`, así que esas versiones reducidas y sin metadatos sí están en el repositorio.

    python3 -I scripts/referencias.py <carpeta-con-las-imágenes> public

- Las referencias de diseño 01–11 salen del ZIP aportado (Vinallop_prompt_y_fotos_Claude.zip).
- El resto se identifica por la huella MD5 del archivo original (los duplicados se descartan).
- Las páginas del presupuesto (12 y 13 del ZIP) no se publican.
- Cada imagen se gira según su orientación, se reduce (lado mayor 1800 px) y se guarda en JPEG SIN
  metadatos (sin EXIF ni ubicación GPS).
- Escribe <publicación>/referencias/*.jpg y <publicación>/referencias/manifest.json.
"""
import glob
import hashlib
import io
import json
import os
import sys
import zipfile

from PIL import Image, ImageOps

MAX = 1800
QUALITY = 82

# referencias de diseño del ZIP: número → nombre de archivo
ZIP_REFS = {
    '01': '01_Cocina_madera_y_mineral.jpg', '02': '02_Entrada_y_fachadas.jpg', '03': '03_Salon_sofa_de_obra.jpg',
    '04': '04_Bano_lavabo_y_acabados.jpg', '05': '05_Isla_estructura_y_huecos.jpg', '06': '06_Isla_ceramica_terracota.jpg',
    '07': '07_Celosia_A_patron_fino.jpg', '08': '08_Celosia_B_huecos_cuadrados.jpg', '09': '09_Lamparas_A_barro.jpg',
    '10': '10_Lamparas_B_terracota_clara.jpg', '11': '11_Algarrobo_mesa_y_lampara.jpg',
}

GRUPOS = {
    'inspiracion': 'Imagen de inspiración',
    'bocetos': 'Bocetos de la propiedad',
    'dron': 'Fotos de dron',
    'casa': 'Fotos de la casa y el algarrobo',
    'parcela': 'Fotos de la parcela y el entorno',
    'mapa': 'Mapa',
    'obra': 'Situación de la obra (21/10/2026)',
    'obra-1111': 'Situación de la obra (11/11/2026)',
    'obra-1116': 'Situación de la obra (16/11/2026)',
    'obra-1120': 'Situación de la obra (19–20/11/2026)',
    'obra-1126': 'Situación de la obra (26/11/2026)',
    'obra-1127': 'Situación de la obra (27/11/2026)',
    'obra-1203': 'Situación de la obra (03/12/2026)',
    'obra-1208': 'Situación de la obra (08/12/2026)',
    'obra-1215': 'Situación de la obra (15/12/2026)',
    'obra-1221': 'Situación de la obra (21/12/2026)',
    'obra-1228': 'Situación de la obra (28/12/2026)',
}

# fotos sueltas: md5 del original (12 primeros caracteres) → (id, grupo, título)
FOTOS = {
    'f5216fe84aa4': ('render-referencia', 'inspiracion', 'Render de referencia: casa encalada con porche y cristalera bajo un árbol grande'),
    'c8d1f7e4075e': ('cadena-lluvia-tejas', 'inspiracion', 'Referencia de la cadena de lluvia: tejas árabes en zigzag empotradas en la esquina de una fachada encalada'),
    '183382fd82dc': ('puerta-finca', 'inspiracion', 'Referencia de la puerta de la finca: barrera de madera de acebuche de dos hojas entre pilares de piedra y pared seca'),
    'abcd1162249c': ('boceto-frontal-a', 'bocetos', 'Boceto del alzado del frontal A (6,20 m de alto, ventanal de 7 m y huecos de 2,25 m)'),
    'ea0396e82b01': ('boceto-planta-baja', 'bocetos', 'Boceto de la planta baja (dormitorio, baño, escalera, cocina y aberturas)'),
    '7030e21e4952': ('boceto-frontal-b', 'bocetos', 'Boceto del alzado del frontal B (puertas de 70 y 120 cm)'),
    '048ef391f6b4': ('boceto-altell', 'bocetos', 'Boceto del altell con la escalera'),
    '13166e1f8d83': ('dron-alto', 'dron', 'Dron: la casa en el olivar, vista alta'),
    '0bdd26924ad5': ('dron-entorno-1', 'dron', 'Dron: entorno de campos e invernaderos'),
    '0c6d2531490e': ('dron-entorno-2', 'dron', 'Dron: olivar y campos vecinos'),
    '430cea7b03db': ('dron-oblicua-1', 'dron', 'Dron: la casa y el algarrobo, vista oblicua'),
    'eda961b2482a': ('dron-cenital', 'dron', 'Dron: vista cenital de las cubiertas'),
    '02f4eb8738ef': ('dron-oblicua-2', 'dron', 'Dron: la casa entre olivos'),
    '580ef4d0557c': ('dron-cercana', 'dron', 'Dron: cubiertas de fibrocemento y fachada, de cerca'),
    '8b1264029034': ('dron-horizonte', 'dron', 'Dron: olivar con la sierra al fondo'),
    '61661e7c3aca': ('dron-olivar', 'dron', 'Dron: la casa en el olivar'),
    '2120f050e772': ('dron-finca', 'dron', 'Dron: la finca entera desde la esquina de la entrada, con los invernaderos al fondo'),
    '6dd1824464d2': ('dron-cenital-aparcamiento', 'dron', 'Dron en vertical: la casa, el algarrobo y el claro donde se dejan los coches'),
    '01f600ae06c1': ('dron-acceso', 'dron', 'Dron: la casa, el olivar y la entrada de la finca (esquina izquierda, junto al camino)'),
    'b74bb44185aa': ('casa-entre-olivos', 'casa', 'La casa entre olivos'),
    '02340701528f': ('casa-desde-olivar', 'casa', 'La casa desde el olivar'),
    '35c359984028': ('casa-lateral', 'casa', 'Fachada lateral entre árboles'),
    '0be4b92713e4': ('casa-frontal-b-1', 'casa', 'Frontal B con las puertas'),
    'bb3cf534ca1f': ('casa-frontal-b-2', 'casa', 'Frontal B con las puertas (otra toma)'),
    '80d744026544': ('casa-algarrobo-lateral', 'casa', 'Algarrobo junto al lateral de la casa'),
    'a9bdffa46b54': ('algarrobo-tronco', 'casa', 'Tronco y raíces del algarrobo'),
    '6826de6219ba': ('algarrobo-casa', 'casa', 'El algarrobo y la casa'),
    'd9dd6caa3f3b': ('olivo-cristalera', 'casa', 'Olivo grande frente a la cristalera (tronco a 3,60 m de la fachada A)'),
    '8142e9856fef': ('olivo-pequeno', 'casa', 'Olivo pequeño frente a la cristalera (tronco a 4,50 m de la fachada A)'),
    'a8ee839867c2': ('parcela-olivar-1', 'parcela', 'Olivar de la parcela'),
    '177057bfe25a': ('parcela-olivar-2', 'parcela', 'Olivar de la parcela (otra toma)'),
    '2e148469ef71': ('parcela-camino', 'parcela', 'Camino de acceso'),
    'e949de80eb2f': ('parcela-vecinos', 'parcela', 'Margen con amapolas y edificación vecina'),
    '8c75407dd25c': ('parcela-entrada', 'parcela', 'Entrada de la finca: camino de grava de 4,70 m de ancho entre la valla'),
    '3b30a1ef0998': ('parcela-entrada-fuera', 'parcela', 'Entrada de la finca desde el camino: hueco de la malla donde va la puerta menorquina, con las vallas móviles a la derecha'),
    '69efdd422079': ('mapa-satelite', 'mapa', 'Captura de Mapas de Apple (vista de satélite)'),
    'b8e5d6bd7f21': ('obra-01-cubierta-retirada', 'obra', 'Cubierta ya retirada en parte: muros encalados al aire, viguetas pretensadas aún puestas y escombro dentro'),
    '3a3a63007c37': ('obra-02-anexo-depositos', 'obra', 'Anexo con depósitos de agua bajo la cubierta ondulada que sigue puesta'),
    '7278f83a4e06': ('obra-03-anexo-muro-roto', 'obra', 'Anexo: depósitos y muro de mampostería abierto por arriba, con piedra de la demolición'),
    '98500e66f403': ('obra-04-acopio', 'obra', 'Acopio junto al frontal B: capazos de escombro, viguetas retiradas y escaleras'),
    '2bd7328cf2bf': ('obra-05-frontal-b-alto', 'obra', 'Frontal B con andamio: coronación de los muros y viguetas que quedan'),
    '948efc9edc95': ('obra-06-frontal-b', 'obra', 'Frontal B con las puertas de madera y el andamio, hacia el algarrobo'),
    '94ec0eed678b': ('obra-07-cocina-chimenea', 'obra', 'Interior al descubierto: hueco de la antigua chimenea, ventana pequeña y alicatado de la cocina'),
    '01109810419c': ('obra-08-lateral', 'obra', 'Muro lateral desde el olivar, con el hueco pequeño y las marcas de obra'),
    '8407aff99c21': ('obra-09-anexo-puertas', 'obra', 'Fachada del anexo con las puertas metálicas'),
    '027edcebd6c6': ('obra-10-anexo-desde-dentro', 'obra', 'Desde el anexo: cubierta ondulada que queda y el muro abierto hacia la casa'),
    '049daa6d9064': ('obra-11-anexo-deposito', 'obra', 'Anexo: depósitos y muro bajo la cubierta ondulada'),
    '46cc7cfe7dc2': ('obra-12-ventana-escombro', 'obra', 'Interior con la ventana pequeña y el escombro de la cubierta'),
    '49f5a67ce927': ('obra-13-coronacion', 'obra', 'Coronación del muro después de quitar la cubierta, con el olivar detrás'),
    '4d78c4f9bb10': ('obra-14-apoyo-viguetas', 'obra', 'Apoyo de las viguetas sobre el muro de mampostería'),
    '5c6913dc0597': ('obra-15-retirada-escombro', 'obra', 'Retirada del escombro dentro de la casa'),
    '45754c85c6c3': ('obra-16-dron-cenital', 'obra', 'Dron en vertical: la parte central de la cubierta ya retirada, los extremos aún cubiertos y el acopio junto al frontal B'),
    '82625fbb5f21': ('obra-17-dron-cenital-2', 'obra', 'Dron en vertical (otra toma): muros al aire con el escombro dentro y la piscina desmontable al sur'),
    '768610a4f8bd': ('obra-18-dron-alto', 'obra', 'Dron más alto: la casa en obra entre los olivos'),
    '721733fc9dea': ('obra-19-dron-finca', 'obra', 'Dron: la finca entera con la casa en obra abajo y los invernaderos al lado'),
    '0b238d139687': ('obra-20-zanjas-y-bano', 'obra-1111', 'Zanjas de cimentación con las armaduras puestas, el bloque del baño actual en pie y el muro de piedra detrás'),
    'c03a0cb7ba56': ('obra-21-desde-olivar', 'obra-1111', 'La obra desde el olivar: el baño actual, el muro de piedra y el escombro, con perfiles metálicos en el suelo'),
    'a05507050e54': ('obra-22-muro-y-zanja', 'obra-1111', 'Muro encalado que queda en pie con la zanja armada a su pie y el interior ya vaciado y nivelado'),
    'a037a052e5c8': ('obra-23-zanja-frontal-b', 'obra-1111', 'Zanja armada a lo largo del muro largo, junto al baño actual, con un hueco bajo su solera'),
    'f490315d3c97': ('obra-24-zanja-y-acopio', 'obra-1111', 'Zanja armada pegada al muro y segunda zanja paralela, con el acopio de bloques de hormigón'),
    '5bd4d4b8294e': ('obra-25-zanja-frontal-b-2', 'obra-1111', 'Zanja armada junto al muro largo y el baño actual (otra toma, con el andamio)'),
    '1e2e39056499': ('obra-26-zanjas-esquina', 'obra-1111', 'Esquina de las zanjas armadas delante del baño actual, con el relleno y el escombro dentro'),
    'aef743fd22c3': ('obra-27-muro-piedra', 'obra-1111', 'Interior relleno de tierra y escombro hasta el muro de piedra y el muro encalado con la puerta'),
    '510eaf6a7647': ('obra-28-cuarto-bano', 'obra-1111', 'Bloque del baño actual con las marcas «250» y «1,50» y la esquina de las zanjas armadas'),
    '599ee5922fce': ('obra-29-piedra-de-cerca', 'obra-1111', 'Muro de mampostería con la cubierta ondulada que queda encima y el muro encalado al lado'),
    'cab62bd11d96': ('obra-30-zanja-bajo-olivo', 'obra-1111', 'Zanja armada en esquina bajo las ramas del olivo, con el replanteo de cuerda'),
    'a9423214eb6d': ('obra-31-muros-en-pie', 'obra-1111', 'Los dos muros que quedan en pie (piedra y encalado con la puerta) y la zanja armada delante'),
    'fc5eb5a1d5bd': ('obra-32-muro-puerta', 'obra-1111', 'Muro encalado con la puerta y la mampostería a la vista en los extremos'),
    'fb7ac88671ff': ('obra-33-muro-puerta-olivo', 'obra-1111', 'Muro encalado con la puerta visto desde la zanja, bajo el olivo'),
    'a11a2d5125e5': ('obra-34-zanja-olivo', 'obra-1111', 'Zanja larga junto al olivo, con raíces a la vista en la pared de la zanja y la armadura todavía fuera'),
    '18c992c7fbef': ('obra-35-acopio-grava', 'obra-1116', 'Acopio: montón de grava, palés de bloque de 20 y material tapado con plástico; al fondo el muro encalado y la puerta del baño actual'),
    '9f1977317517': ('obra-36-zanja-algarrobo', 'obra-1116', 'Zanja armada junto al baño actual, bajo el algarrobo, con las esperas de dos pilares en la esquina y bloques acopiados'),
    'fa37f26c5d94': ('obra-37-esperas-esquina', 'obra-1116', 'Esquina de la zapata ya hormigonada contra el baño actual, con las esperas de dos pilares'),
    '0014c6727291': ('obra-38-zapata-frontal-b', 'obra-1116', 'Zapata hormigonada a lo largo del muro largo con esperas de pilares; hueco bajo la solera del baño actual junto a la zapata'),
    '131ce876fed9': ('obra-39-zapata-frontal-b-2', 'obra-1116', 'Zapata hormigonada a lo largo del muro largo con esperas de pilares (otra toma)'),
    'fc159e67f71f': ('obra-40-zapatas-cuarto', 'obra-1116', 'Zapatas hormigonadas en esquina delante del bloque del baño actual, con esperas de pilares y bloques de arranque'),
    'd3c0584a6d76': ('obra-41-zapata-esperas', 'obra-1116', 'Zapata hormigonada con esperas de pilares y primeros bloques, hacia el muro de mampostería'),
    '98f85a28fecb': ('obra-42-zanja-olivar', 'obra-1116', 'Vista desde el olivar: zanja armada todavía abierta, interior relleno de piedra y el bloque del baño con una cara nueva de bloque blanco'),
    '2565cbf28d78': ('obra-43-zanja-olivo', 'obra-1116', 'Zanja todavía abierta junto al olivo grande, con palés de bloque repartidos'),
    '5d3a870fde07': ('obra-44-zanja-esquina-algarrobo', 'obra-1116', 'Zanja en L todavía abierta con la armadura, entre el olivo grande y el algarrobo'),
    '430bd66b50cc': ('obra-45-zapata-muro-piedra', 'obra-1116', 'Zapata hormigonada pegada al muro de mampostería, con una espera de pilar'),
    '29f56caee0f6': ('obra-46-esperas-en-fila', 'obra-1116', 'Zapata hormigonada con las esperas de los pilares en fila hacia el olivar'),
    'a179252dac92': ('obra-47-zapata-caseta', 'obra-1116', 'Zapata hormigonada con esperas junto al interior ya rellenado; al fondo el bloque del baño con la cara de bloque blanco'),
    '2420ca663fb4': ('obra-48-zapata-muro-encalado', 'obra-1116', 'Zapata hormigonada pegada al muro encalado, con las esperas de los pilares'),
    'b1163423e1d3': ('obra-49-arranque-pilar', 'obra-1116', 'Arranque de pilar sobre la zapata, en la esquina del bloque del baño actual'),
    '857db8e3dd1a': ('obra-50-zapata-muro-encalado-2', 'obra-1116', 'Zapata hormigonada pegada al muro encalado (otra toma)'),
    '64152696bddf': ('obra-51-muros-bloque', 'obra-1120', 'Muros nuevos de bloque de 20 levantados en el extremo de la casa contrario al algarrobo, junto al bloque del baño antiguo, con las armaduras de los pilares'),
    '40528682c7f8': ('obra-52-muros-bloque-2', 'obra-1120', 'Muros de bloque de 20 a distintas alturas, con esperas de pilares, y al fondo el muro de mampostería y el muro encalado que siguen en pie'),
    '64fc4f41a508': ('obra-53-muros-bloque-3', 'obra-1120', 'Recinto de bloque de 20 con el interior lleno de escombro y tierra; pilares armados en las esquinas'),
    'a89803112328': ('obra-54-zapata-frontal-a', 'obra-1120', 'Zapata hormigonada a lo largo del frontal A con los primeros bloques; interior relleno de piedra y tierra'),
    'f9864545d9bd': ('obra-55-muros-viejos', 'obra-1120', 'Muro de mampostería y muro encalado con la puerta todavía en pie, con tubos de PVC acopiados delante'),
    '034bf018c864': ('obra-56-muro-alto-pilares', 'obra-1120', 'Muro de bloque de ≈1,5 m con pilares armados y andamio con palés de bloque encima'),
    '746582558bc6': ('obra-57-muro-alto-pilares-2', 'obra-1120', 'Muro de bloque de ≈1,5 m con pilares armados (otra toma)'),
    '011f8858dda6': ('obra-58-muros-atardecer', 'obra-1120', 'Vista general de los muros nuevos de bloque y los pilares armados, con el andamio cargado de bloque'),
    '525b308b7ac9': ('obra-59-albanil-hilada', 'obra-1120', 'Albañil levantando el muro largo de bloque a cordel, junto al bloque del baño antiguo'),
    '38784b1690eb': ('obra-60-bano-antiguo', 'obra-1120', 'Bloque del baño antiguo medio derribado (se ven sus azulejos) y el muro nuevo arrimándose a él'),
    '3c39db6675b0': ('obra-61-muro-bano-antiguo', 'obra-1120', 'Muro nuevo de bloque llegando al bloque del baño antiguo'),
    '3ca9513d52d6': ('obra-62-relleno-interior', 'obra-1120', 'Interior relleno de piedra, tierra y escombro mezclado, delante del muro de mampostería'),
    'af3cd54ce631': ('obra-63-zapata-olivo', 'obra-1120', 'Zapata ya hormigonada junto al olivo grande, donde antes estaba la zanja abierta'),
    '33ae6d29a05b': ('obra-64-zapata-olivo-2', 'obra-1120', 'Zapata hormigonada junto al olivo grande y relleno de piedra en el interior'),
    '6a4c6dd8ecbe': ('obra-65-dron-oblicua', 'obra-1120', 'Dron (19/11/2026): la casa entre el algarrobo y los olivos, con los muros nuevos de bloque en un extremo y los muros viejos aún en pie'),
    'd01115ac39ca': ('obra-66-dron-cenital', 'obra-1120', 'Dron en vertical (19/11/2026): perímetro de zapatas completo, muros de bloque en el extremo contrario al algarrobo y acopios alrededor'),
    'ce4fa54da2d7': ('obra-67-muros-atardecer', 'obra-1126', 'Muros de bloque a altura completa en el extremo de la casa, con el muro encalado viejo todavía en pie a la izquierda'),
    '1a80c39afece': ('obra-68-muros-atardecer-2', 'obra-1126', 'Muros de bloque a altura completa (otra toma, bajo el olivo)'),
    'b5cfb8fd864a': ('obra-69-recinto-interior', 'obra-1126', 'Interior del extremo de la casa: muros de bloque a altura completa, viguetas apoyadas arriba y escombro en el suelo'),
    'f12f37c1bb4f': ('obra-70-recinto-interior-2', 'obra-1126', 'Interior del extremo de la casa al atardecer (otra toma)'),
    'fd97adbca057': ('obra-71-caseta-puerta', 'obra-1126', 'Volumen de bloque con el hueco de puerta y su dintel, levantado a altura completa'),
    '999dec2ba8f0': ('obra-72-forjado-desde-abajo', 'obra-1126', 'Viguetas pretensadas con bovedilla cerámica plana colocadas sobre los muros nuevos, vistas desde dentro'),
    '7af9e1c2243b': ('obra-73-muro-coronacion', 'obra-1126', 'Muro largo de bloque terminado arriba, con el andamio'),
    '0cfc91a85513': ('obra-74-muro-junto-encalado', 'obra-1126', 'Primera hilada del muro nuevo levantándose pegada por fuera al muro encalado viejo'),
    '94c724ba987c': ('obra-75-viguetas-nivel', 'obra-1126', 'Viguetas y bovedillas cerámicas colocadas, con el nivel encima'),
    '91f56103bf70': ('obra-76-muro-esperas', 'obra-1126', 'Muro de bloque de ≈3 m con esperas de pilares'),
    '703038297202': ('obra-77-muro-olivo', 'obra-1126', 'Muro largo de bloque junto al olivo, con el muro encalado viejo detrás'),
    '5910717e0447': ('obra-78-hueco-escombro', 'obra-1126', 'Interior con escombro mezclado (azulejos y cerámica) visto desde un hueco del muro nuevo'),
    '57defffdcb98': ('obra-79-apuntalando', 'obra-1126', 'Albañiles apuntalando las viguetas del forjado'),
    'f12a9fa92f8e': ('obra-80-apuntalando-2', 'obra-1126', 'Albañiles apuntalando las viguetas del forjado (otra toma)'),
    '40be20a93e09': ('obra-81-viguetas-cielo', 'obra-1126', 'Viguetas pretensadas sobre los muros nuevos, desde abajo'),
    '75d3b5ea5cef': ('obra-82-caseta-olivo', 'obra-1126', 'Volumen de bloque con la puerta y el forjado colocado arriba, bajo el olivo'),
    '21dcbb5a479e': ('obra-83-caseta-peto', 'obra-1127', 'Caseta del cuarto técnico con los albañiles levantando el peto de la terraza sobre el forjado'),
    'c24425fcaf45': ('obra-84-bovedilla-caseta', 'obra-1127', 'Techo de la caseta desde abajo: viguetas pretensadas y bovedilla cerámica plana'),
    'cf0d462bd50b': ('obra-85-caseta-xps', 'obra-1127', 'Interior de la caseta: forjado arriba y planchas de XPS colocadas en vertical al pie de los muros'),
    '60b49b8af93a': ('obra-86-caseta-olivar', 'obra-1127', 'La caseta y los muros viejos desde el olivar'),
    '1c735bcac650': ('obra-87-caseta-xps-suelo', 'obra-1127', 'Interior de la caseta con el XPS perimetral al pie de los muros y escombro en el suelo'),
    '9d1dbc5879c8': ('obra-88-poda-algarrobo', 'obra-1127', 'Poda del algarrobo junto a la casa, con las ramas cortadas en el suelo'),
    '9a7f4a0d68d3': ('obra-89-peto-terraza', 'obra-1127', 'Peto de bloque de la terraza del altell levantándose sobre el forjado de la caseta'),
    '9f8468f2704c': ('obra-90-vista-terraza-sierra', 'obra-1127', 'Vista desde la terraza: el olivar, los invernaderos y la sierra al fondo'),
    'e93d1fdd76bd': ('obra-91-muros-viejos-vaciado', 'obra-1127', 'Desde arriba: el muro de piedra y el muro encalado todavía en pie, con el interior vaciado y una zanja abierta'),
    '2f642cec01e3': ('obra-92-vista-terraza-olivar', 'obra-1127', 'Vista desde la terraza hacia el olivar y la sierra'),
    '7db39a83440c': ('obra-93-vista-terraza-peto', 'obra-1127', 'Vista desde la terraza por encima del peto: olivar y montañas'),
    'c98da746cb82': ('obra-94-terraza-peto-bloques', 'obra-1127', 'Terraza de la caseta con el peto de bloque en marcha y bloques acopiados encima'),
    'a63624a2518b': ('obra-95-frontal-b-acopio', 'obra-1203', 'Frontal B: muro encalado viejo todavía en pie con su puerta metálica, primera hilada del muro nuevo a su pie y acopio de XPS, placas y cemento'),
    '3634e12f8b0e': ('obra-96-derribo-muro-viejo', 'obra-1203', 'Derribo del muro viejo de la casa junto al algarrobo (mampostería y encalado), con la viga de hormigón antigua todavía encima'),
    '26f24bde336e': ('obra-97-caseta-solera-ventanas', 'obra-1203', 'Caseta del cuarto técnico: solera interior hormigonada, dos huecos altos rectangulares, pilares rellenos de hormigón y puerta metálica galvanizada a pie de obra'),
    '30b789e83fba': ('obra-98-xps-etiqueta', 'obra-1203', 'Etiqueta del XPS: ChovAFOAM 300 M40 (BMI), 40 mm, 1250 × 600 mm, λ 0,034 W/mK, R 1,15 m²K/W, CS(10/Y) 300 kPa'),
    'a4f2d2a8ca4e': ('obra-99-xps-acopio', 'obra-1203', 'Acopio de planchas de XPS ChovAFOAM 300 M40 de 40 mm'),
    '452951884439': ('obra-100-solera-caseta', 'obra-1203', 'Solera de la caseta recién hormigonada, con el XPS perimetral de 40 mm en el canto'),
    '094b3d9fa283': ('obra-101-solera-caseta-puerta', 'obra-1203', 'Solera de la caseta y su canto en la puerta, con el XPS perimetral'),
    'd0e2e37f325d': ('obra-102-muro-coronacion-manchas', 'obra-1203', 'Muro largo de bloque a altura completa, con manchas de agua en las hiladas de arriba'),
    '4c929243ecc7': ('obra-103-muros-viejos-algarrobo', 'obra-1203', 'Muro de mampostería y muro encalado que quedan en pie junto al algarrobo podado; zanja de zapata delante'),
    'e5e50a32f7a5': ('obra-104-muro-nuevo-muros-viejos', 'obra-1203', 'Muro nuevo de bloque a media altura y, detrás, los muros viejos con el escombro del derribo'),
    '22c9550ac15c': ('obra-105-xps-mallazo-solera', 'obra-1203', 'Solera de la caseta hormigonándose: XPS horizontal bajo la solera y malla de acero apoyada directamente sobre el XPS'),
    '91b3163b225c': ('obra-106-supermul', 'obra-1208', 'Bidón de Supermul (BMI · Chova): imprimador de emulsión bituminosa para preparar superficies antes de la lámina asfáltica'),
    '92655adf246f': ('obra-107-supermul-etiqueta', 'obra-1208', 'Etiqueta del Supermul: emulsión bituminosa no iónica, 25 kg, «producto no apto para intemperie»'),
    '6671e54c6c8f': ('obra-108-vista-olivar', 'obra-1208', 'Vista desde arriba hacia el olivar y la sierra'),
    '7c37e623ae04': ('obra-109-muro-piedra-xps', 'obra-1208', 'Zona del frontal B tras el derribo del muro encalado: queda el muro de mampostería; XPS verde en el pie del muro nuevo junto al olivo y escombro mezclado'),
    '7ac330afabed': ('obra-110-pilar-peto', 'obra-1208', 'Espera de pilar en la esquina del peto de la terraza, con la primera hilada pintada de negro'),
    'a18132fb5df7': ('obra-111-muro-nuevo-pilares', 'obra-1208', 'Muro nuevo de bloque con pilares armados en los huecos, sobre la zapata; escombro mezclado al lado'),
    '72f8b79ed36f': ('obra-112-terraza-impermeabilizada', 'obra-1208', 'Terraza de la caseta con una capa bituminosa negra en toda la superficie y subiendo por el peto'),
    'e06e17fb243b': ('obra-113-terraza-impermeabilizada-2', 'obra-1208', 'Terraza de la caseta impermeabilizada (otra toma), con pisadas sobre la capa'),
    '49c974c4c422': ('obra-114-terraza-esquina-peto', 'obra-1208', 'Esquina de la terraza: capa bituminosa subiendo por el peto y huecos del bloque abiertos arriba'),
    '5b5a7b9c3e3c': ('obra-115-terraza-sierra', 'obra-1208', 'Terraza de la caseta con la sierra al fondo'),
    '5e6ea7d313b4': ('obra-116-terraza-sierra-2', 'obra-1208', 'Terraza de la caseta con la sierra al fondo (otra toma)'),
    'bf0cc7be8511': ('obra-117-algarrobo-relleno', 'obra-1215', 'Algarrobo con relleno de piedra y escombro hasta el tronco; al fondo, armaduras de pilares y acopio'),
    '9a504fd4fd6f': ('obra-118-murete-zuncho-algarrobo', 'obra-1215', 'Murete perimetral de bloque con zuncho en U armado, sin hormigonar, y relleno de escombro junto al algarrobo'),
    'f603af02a83c': ('obra-119-olivo-muros-nuevos', 'obra-1215', 'Olivo dentro del relleno y, detrás, los muros nuevos de bloque con una espera de pilar'),
    '96eb58492761': ('obra-120-olivo-muros-nuevos-2', 'obra-1215', 'Olivo y muros nuevos de bloque (otra toma)'),
    '374f44d80313': ('obra-121-olivo-relleno-murete', 'obra-1215', 'Olivo con relleno de piedra alrededor del tronco; a la derecha, el murete con zuncho armado'),
    '8b7a94aa3710': ('obra-122-olivar-murete', 'obra-1215', 'El olivar desde el murete con zuncho; bloques acopiados'),
    '90985273d81d': ('obra-123-piscina-hormigonera', 'obra-1215', 'Piscina desmontable y hormigonera en el olivar'),
    'a40fac70b715': ('obra-124-olivo-relleno-murete-2', 'obra-1215', 'Olivo con relleno alrededor del tronco y murete con zuncho (otra toma)'),
    '07e9ca54def3': ('obra-125-algarrobo-relleno-tronco', 'obra-1215', 'Relleno de escombro mezclado (bloque, teja, cerámica) hasta el tronco del algarrobo; murete con zuncho a la izquierda'),
    'f46e80375c7a': ('obra-126-interior-muro-nuevo', 'obra-1215', 'Muro nuevo de bloque a media altura con un perfil metálico de replanteo y esperas de pilar'),
    '4fcfeae356cb': ('obra-127-muros-bloque-caseta', 'obra-1215', 'Muros nuevos de bloque: la caseta a altura completa y el resto más bajo, con escombro dentro'),
    '28794ba08f83': ('obra-128-murete-zuncho', 'obra-1215', 'Murete perimetral de bloque con zuncho armado que encierra el relleno junto al olivo y el algarrobo'),
    '6f06ddde8157': ('obra-129-muro-relleno-olivar', 'obra-1215', 'Muro de bloque a media altura, relleno de piedra y el olivar detrás'),
    '8bb4c9c16e1c': ('obra-130-recinto-relleno-muro-viejo', 'obra-1215', 'Relleno de tierra y piedra entre el murete con zuncho y el muro nuevo; tramo de muro viejo encalado en pie al fondo'),
    '83dc9fcf880b': ('obra-131-caseta-muro-nuevo', 'obra-1215', 'Fachada de la caseta y muro nuevo de bloque a su lado'),
    '9040c41b1718': ('obra-132-acopio-piedra-bloque', 'obra-1221', 'Acopio de piedra, bloque y materiales junto a los olivos; al fondo, muros de la casa'),
    '3cd99b97b12c': ('obra-133-interior-escombro-xps', 'obra-1221', 'Interior lleno de piedra y escombro; arranque del muro forrado con placas de XPS'),
    '8fa921aeb504': ('obra-134-esquina-espera-pilar', 'obra-1221', 'Esquina con espera de pilar (armadura vertical) y relleno de piedra en el interior'),
    '37f17eed249a': ('obra-135-interior-muros-altos', 'obra-1221', 'Interior de la casa hacia el extremo de muros a altura completa; XPS en la base de los muros'),
    'f4ded91ddaf2': ('obra-136-interior-hacia-cuarto', 'obra-1221', 'Interior desde la otra punta: relleno de tierra y piedra, muros a media altura y testero alto al fondo'),
    '69c1ed69c214': ('obra-137-interior-esperas', 'obra-1221', 'Interior con esperas de pilar asomando sobre el muro y relleno pendiente de nivelar'),
    '0991b5ec60f6': ('obra-138-interior-algarrobo', 'obra-1221', 'Interior hacia el algarrobo: relleno de escombro, muros de bloque y zócalo de XPS'),
    '4ac548b05142': ('obra-139-adhesivo-xps', 'obra-1221', 'Sacos de adhesivo (Ecolanic) para pegar las placas de XPS'),
    '7184f38780a4': ('obra-140-mortero-m75', 'obra-1221', 'Acopio de mortero M7,5 en sacos de 25 kg'),
    'da0b167c79ae': ('obra-141-andamio-xps-exterior', 'obra-1221', 'Muro desde el andamio: hiladas de bloque sobre el zócalo de XPS por fuera'),
    'bcf2e0f470a8': ('obra-142-murete-y-muro', 'obra-1221', 'Murete perimetral de la solera terminado y muro de la casa levantándose detrás'),
    'b745a9b7dd42': ('obra-143-algarrobo-relleno-ceramica', 'obra-1221', 'Relleno de escombro cerámico y azulejo contra el tronco del algarrobo'),
    'c712a58e58ee': ('obra-144-olivo-relleno-ceramica', 'obra-1221', 'Relleno de escombro hasta el tronco del olivo; muro con zócalo de XPS al fondo'),
    '498218ad02bd': ('obra-145-murete-esquina-olivo', 'obra-1221', 'Esquina del murete perimetral de bloque con el relleno dentro y el olivo'),
    'ad20edbb3c07': ('obra-146-poda-algarrobo', 'obra-1221', 'Ramas de la poda del algarrobo delante del murete'),
    'b5fe8a366aa6': ('obra-147-muros-altos-xps', 'obra-1221', 'Muros a altura completa en la esquina y zócalo de XPS en primer plano'),
    'a6f68d7e3041': ('obra-148-fachada-larga-esperas', 'obra-1228', 'Fachada larga a altura completa con las esperas de pilar arriba, hueco de puerta con dintel y zócalo de XPS'),
    '65d6821df8d4': ('obra-149-fachada-larga-andamio', 'obra-1228', 'Fachada larga desde la esquina de la caseta: muro terminado, andamio y solera de acceso'),
    'bf4fd2434b77': ('obra-150-fachada-larga-sombra', 'obra-1228', 'Muro largo terminado visto desde el camino, con la puerta al fondo'),
    '9aa65ded584c': ('obra-151-coronacion-muro', 'obra-1228', 'Coronación del muro largo con las esperas de pilar; acopio de material fuera'),
    '117ca4eeb2d1': ('obra-152-zanja-saneamiento', 'obra-1228', 'Interior: zanja con el tubo de saneamiento a lo largo de la casa y las bajantes al fondo'),
    '55d1bea545cf': ('obra-153-saneamiento-desde-muro', 'obra-1228', 'El tubo de saneamiento en la zanja visto desde lo alto del muro'),
    '8f1aa25f2d14': ('obra-154-saneamiento-y-murete', 'obra-1228', 'Tubo de saneamiento en la zanja y murete de bloque con XPS a la derecha'),
    'c9749424bd00': ('obra-155-esquina-bajante', 'obra-1228', 'Esquina interior con la bajante gris, tubo rojo corrugado, zócalo de XPS y una armadura en el suelo'),
    '526467963d9d': ('obra-156-solera-armadura-pilar', 'obra-1228', 'Recinto de la solera exterior relleno de piedra y la armadura de un pilar junto al olivo'),
    'c87eb71b68b7': ('obra-157-solera-olivo-sierra', 'obra-1228', 'Recinto de la solera exterior con el olivo y la sierra al fondo'),
    '67434ac03b99': ('obra-158-murete-xps-olivo', 'obra-1228', 'Murete perimetral de bloque con XPS por dentro y el relleno hasta el olivo'),
    '8b0a3e31de00': ('obra-159-murete-xps-muros', 'obra-1228', 'Murete perimetral con XPS y los muros de la casa detrás'),
    'd65f0f4d87cb': ('obra-160-murete-algarrobo-podado', 'obra-1228', 'Esquina del murete con XPS y el tubo negro; al fondo, el algarrobo muy podado'),
    'e3c7996a2658': ('obra-161-murete-esquina-tubo', 'obra-1228', 'La misma esquina del murete, más cerca, con el tubo negro entrando'),
    'f63e6dd8d0b5': ('obra-162-algarrobo-escombro', 'obra-1228', 'Escombro cerámico bajo el algarrobo y junto al olivo, con el andamio de la caseta'),
    'db3411c46029': ('obra-163-escombro-azulejo', 'obra-1228', 'Montón de azulejo y cerámica rota delante del olivo y de los muros'),
    '99b0bd3e2d44': ('obra-164-muro-algarrobo-xps', 'obra-1228', 'Muro de la entrada hacia el algarrobo con el XPS y las marcas azules de los focos (cada 1,80 m) y las esperas de dos pilares'),
    '07338d716a79': ('obra-165-dron-oblicua', 'obra-1228', 'Vista de dron: la casa entre los olivos, la caseta con el forjado hecho y el acopio de material'),
    '9965d357a20c': ('obra-166-dron-entorno', 'obra-1228', 'Vista de dron del entorno: la finca, los invernaderos y la sierra al fondo'),
    '0e4cfce007ad': ('obra-167-dron-acceso', 'obra-1228', 'Vista de dron desde el camino: acceso, acopio y la casa'),
    'd099e2f6ad3f': ('obra-168-dron-cenital', 'obra-1228', 'Cenital de dron: tubo de saneamiento a lo largo de la casa, zanja hacia la caseta, tubo en diagonal y solera del porche'),
    '02232eda96c1': ('obra-169-dron-cenital-alto', 'obra-1228', 'Cenital alto de dron: la casa en la parcela'),
    '680ce0e0dc41': ('obra-170-dron-cenital-alto-2', 'obra-1228', 'Cenital alto de dron con la balsa y el acopio'),
    '0b558fc8f79b': ('obra-171-tubo-muro-ramal', 'obra-1228', 'Tubo de desagüe de Ø 110 junto al muro, con un ramal de Ø 40, entrando en la zanja'),
    'edb993b6e106': ('obra-172-tubo-muro-zanja', 'obra-1228', 'El mismo tubo junto al muro y su llegada a la zanja del saneamiento'),
    '4d4ed4c88541': ('obra-173-extractor-desague-isla', 'obra-1228', 'Tubo del extractor de la isla (vertical con codo) y desagüe de Ø 40 de la isla al lado'),
    '9c9c37a869e9': ('obra-174-esquina-tubos', 'obra-1228', 'Esquina con tubos sobre el escombro: tubo largo y tubo fino a lo largo del muro'),
    '38d14508dd94': ('obra-175-esquina-tubos-2', 'obra-1228', 'Tubos cruzados en la esquina antes de tapar'),
    '26c5a4f08d26': ('obra-176-saneamiento-ramal', 'obra-1228', 'Unión en T del saneamiento en la zanja con un ramal lateral'),
    '50bd35018736': ('obra-177-desague-isla', 'obra-1228', 'Desagüe de Ø 40 de la isla con su codo hacia el saneamiento'),
    '17570655e0f9': ('obra-178-corrugados-algarrobo', 'obra-1228', 'Corrugados rojos de luz y riego del algarrobo saliendo bajo el XPS'),
    '31f5ff4c84f6': ('obra-179-vista-saneamiento', 'obra-1228', 'Desde la caseta: saneamiento hasta la bajante del muro del algarrobo, extractor y desagüe de la isla'),
    '5c99ebc44512': ('obra-180-saneamiento-t', 'obra-1228', 'Otra unión en T del saneamiento con un ramal'),
    '3a311490ac95': ('obra-181-vista-planta-baja', 'obra-1228', 'Vista general de la planta baja con los tubos tendidos'),
    '1acc4e40c9b7': ('obra-182-solera-porche', 'obra-1228', 'Solera del porche junto al olivo con el andamio'),
    '8cfa50bda13d': ('obra-183-esquina-solera-olivo', 'obra-1228', 'Esquina de la solera con el XPS y la armadura, junto al olivo'),
    'aa4cf3897dc2': ('obra-184-olivar-atardecer', 'obra-1228', 'El olivar y la sierra al atardecer desde la caseta'),
    '2112fae0d660': ('obra-185-vista-algarrobo', 'obra-1228', 'Desde la caseta hacia el algarrobo: zanja, tubos y muros'),
}



def save(img: Image.Image, path: str) -> tuple[int, int]:
    img = ImageOps.exif_transpose(img)
    img = img.convert('RGB')
    img.thumbnail((MAX, MAX), Image.LANCZOS)
    # se guarda sin exif ni icc: no hay ubicación ni datos del teléfono
    img.save(path, 'JPEG', quality=QUALITY, optimize=True, progressive=True)
    return img.size


def main(src: str, out: str) -> None:
    dest = os.path.join(out, 'referencias')
    os.makedirs(dest, exist_ok=True)
    refs = {}
    zips = glob.glob(os.path.join(src, '*Vinallop_prompt_y_fotos_Claude.zip'))
    if zips:
        with zipfile.ZipFile(zips[0]) as z:
            for n, name in ZIP_REFS.items():
                w, h = save(Image.open(io.BytesIO(z.read(name))), os.path.join(dest, f'ref-{n}.jpg'))
                refs[n] = {'src': f'referencias/ref-{n}.jpg', 'w': w, 'h': h}
    galeria = []
    seen = set()
    for f in sorted(glob.glob(os.path.join(src, '*'))):
        if not f.lower().endswith(('.jpg', '.jpeg', '.png')):
            continue
        h = hashlib.md5(open(f, 'rb').read()).hexdigest()
        if h in seen:
            continue
        seen.add(h)
        meta = FOTOS.get(h[:12])
        if not meta:
            print('sin clasificar (no se publica):', os.path.basename(f))
            continue
        fid, grupo, titulo = meta
        w, hh = save(Image.open(f), os.path.join(dest, f'{fid}.jpg'))
        galeria.append({'id': fid, 'src': f'referencias/{fid}.jpg', 'w': w, 'h': hh, 'grupo': grupo, 'titulo': titulo})
    # fotos ya publicadas cuyo original no está en esta carpeta: se conservan tal cual
    previo = os.path.join(dest, 'manifest.json')
    if os.path.exists(previo):
        hechas = {g['id'] for g in galeria}
        for g in json.load(open(previo, encoding='utf-8')).get('galeria', []):
            if g['id'] not in hechas and any(v[0] == g['id'] for v in FOTOS.values()) and os.path.exists(os.path.join(out, g['src'])):
                galeria.append(g)
    orden = list(GRUPOS)
    ids = [v[0] for v in FOTOS.values()]
    galeria.sort(key=lambda g: (orden.index(g['grupo']), ids.index(g['id'])))
    # sin el ZIP en la carpeta se conservan las referencias ya publicadas
    if not refs and os.path.exists(previo):
        refs = json.load(open(previo, encoding='utf-8')).get('refs', {})
    manifest = {'version': 1, 'grupos': GRUPOS, 'refs': refs, 'galeria': galeria}
    with open(os.path.join(dest, 'manifest.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)
    print(f'{len(refs)} referencias y {len(galeria)} fotos en {dest}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
