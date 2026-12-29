"""Anteproyecto · Casa Vinallop · Lo Molí · Delta → HTML para imprimir a PDF."""
import json, re, sys, html, base64

# uso: python3 doc.py <salida> <casa-vinallop> <fecha dd/mm/aaaa>
AP, REPO, FECHA = sys.argv[1], sys.argv[2], sys.argv[3]
RD = f'{REPO}/anteproyecto/renders-dia'
import os
from PIL import Image
os.makedirs(f'{AP}/img', exist_ok=True)
PUB = f'{REPO}/public'
LAY = json.load(open(f'{AP}/layout.json'))
OUT = json.load(open(f'{AP}/outdoor.json'))['outdoor']
PEND = json.load(open(f'{AP}/pendientes.json'))
PART = json.load(open(f'{AP}/partidas.json'))
REND = json.load(open(f'{PUB}/renders/renders.json'))['renders']
MAN = {g['id']: g for g in json.load(open(f'{PUB}/referencias/manifest.json'))['galeria']}
LOGO = 'data:image/png;base64,' + base64.b64encode(open(f'{REPO}/src/assets/logo-lo-moli.png', 'rb').read()).decode()
E = html.escape


def eur(v):
    return f'{v:,.0f}'.replace(',', '.') + ' €'


def m(v, d=2):
    return f'{v:.{d}f}'.replace('.', ',')


def area(poly):
    a = 0
    for i in range(len(poly)):
        x0, y0 = poly[i]; x1, y1 = poly[(i + 1) % len(poly)]
        a += x0 * y1 - x1 * y0
    return abs(a) / 2


def table(head, rows, cls=''):
    h = ''.join(f'<th>{E(c)}</th>' for c in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'


def md_inline(s):
    s = E(s)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)


def tag(estado):
    k = {'En obra': 'obra', 'Presupuestado': 'pres', 'Decidido': 'dec', 'Pendiente': 'pend', 'Propuesto': 'prop', 'Orientativo': 'ori', 'Medido': 'med', 'Estimado': 'ori'}
    for key, c in k.items():
        if estado.startswith(key):
            return f'<span class="tag {c}">{E(key)}</span>' + (E(estado[len(key):]) if len(estado) > len(key) else '')
    return E(estado)


def small(id_, g):
    """copia reducida (1000 px, JPEG) para que el PDF no pese demasiado"""
    out = f'{AP}/img/{id_}.jpg'
    if not os.path.exists(out):
        im = Image.open(f'{PUB}/{g["src"]}').convert('RGB'); im.thumbnail((1000, 1000)); im.save(out, quality=80)
    return out


def foto(id_, cap=None, cls=''):
    g = MAN[id_]
    return f'<figure class="{cls}"><img src="file://{small(id_, g)}"/><figcaption>{E(cap or g["titulo"])}</figcaption></figure>'


RT = {'Noche · fachada de la entrada con los focos de suelo': 'Fachada de la entrada (frontal B) y jardín seco', 'Noche · entrada en escorzo con los focos cada 1,80 m': 'Entrada en escorzo desde el lado del algarrobo'}


def rtitle(t):
    if t in RT:
        return RT[t]
    return t[len('Noche · '):][0].upper() + t[len('Noche · ') + 1:] if t.startswith('Noche · ') else t


def render(id_):
    r = next(x for x in REND if x['id'] == id_)
    return f'<figure class="rd"><img src="file://{RD}/{id_}.jpg"/><figcaption>{E(rtitle(r["titulo"]))}</figcaption></figure>'


# ----- memoria de calidades: tablas por sección
MEM = open(f'{REPO}/MEMORIA_CALIDADES.md').read()


def mem_table(num):
    sec = re.search(rf'^## {num}\. .*?$(.*?)(?=^## |\Z)', MEM, re.S | re.M).group(1)
    rows = [l for l in sec.splitlines() if l.startswith('|')]
    head = [c.strip() for c in rows[0].strip('|').split('|')]
    body = []
    for l in rows[2:]:
        cells = [c.strip() for c in l.strip('|').split('|')]
        cells = [md_inline(c) for c in cells]
        if len(cells) == 3:
            cells[2] = tag(re.sub(r'<.*?>', '', cells[2])) if not '<b>' in cells[2] else cells[2]
        body.append(cells)
    return table(head, body, 'mem')


sections = []
toc = []


def sec(num, title, body, cls=''):
    toc.append((num, title))
    sections.append(f'<section class="{cls}"><h1><span class="n">{num}</span>{E(title)}</h1>{body}</section>')


# =============================================================== portada
cover = f'''
<section class="cover">
  <img class="logo" src="{LOGO}"/>
  <div class="ctitle">Anteproyecto</div>
  <div class="csub">Casa Vinallop · Lo Molí · Delta</div>
  <div class="cline"></div>
  <div class="cdesc">Rehabilitación y ampliación de una casa de campo con planta alta, entre el olivar y el algarrobo.<br/>Documentación de partida para el arquitecto: estado de la obra, programa, estructura, saneamiento, instalaciones, calidades, planos y renders.</div>
  <img class="cimg" src="file://{RD}/v01-exterior.jpg"/>
  <div class="cmeta"><div><b>Fecha</b>{FECHA}</div><div><b>Versión</b>Documento de trabajo n.º 1</div><div><b>Preparado por</b>La propiedad, con el estudio 3D de la casa</div></div>
  <div class="cwarn">Este documento no es un proyecto básico ni de ejecución y no tiene firma técnica. Recoge lo que se ve en obra, lo medido por la propiedad, los presupuestos recibidos y las decisiones de la propiedad. Toda solución estructural, de saneamiento, de aislamiento o de impermeabilización debe calcularla, validarla y firmarla un técnico competente.</div>
</section>'''

# =============================================================== 1 objeto
sec('1', 'Objeto del documento y encargo al arquitecto', f'''
<p>La propiedad está rehabilitando y ampliando una casa de campo de una planta en la finca <b>Lo Molí</b> (Delta), con una planta alta nueva. La obra ya ha empezado: se ha derribado la casa antigua salvo algún muro, se ha hecho la cimentación y se han levantado los muros nuevos de bloque hasta la altura completa. Este anteproyecto reúne toda la información disponible para que un arquitecto pueda <b>revisar lo hecho, completar el diseño, calcular lo que falta y redactar el proyecto</b>.</p>
<h2>Qué se pide al arquitecto</h2>
<ol class="enc">
<li><b>Revisión del estado actual</b>: comprobar en obra la cimentación, los muros de bloque, los pilares en el hueco del bloque y las esperas, y decir qué se puede aprovechar y qué hay que reforzar.</li>
<li><b>Cálculo y firma de la estructura</b>: zuncho y pilares del ventanal de 7 m, cinturón de coronación, cubierta plana de vigas de hormigón con revoltón cerámico visto, forjado de madera de la planta alta, pasarela metálica y escalera de caracol, porche (ver capítulo 6 y planos E-01, E-02).</li>
<li><b>Proyecto de saneamiento</b>: red de fecales y grises de los dos baños y la cocina, ventilación, fosa séptica nueva y su ubicación, recuperación de la fosa antigua como aljibe de pluviales, y red de pluviales (capítulo 7 y planos S-01, S-02).</li>
<li><b>Envolvente</b>: aislamiento de la cubierta (hoy sin presupuestar), impermeabilizaciones, solera aislada con lámina, trasdosados y carpinterías, con la justificación energética que corresponda.</li>
<li><b>Instalaciones</b>: coordinar electricidad (acometida y receptora), agua fría y caliente con depósito, aerotermia y posible suelo radiante, iluminación y domótica.</li>
<li><b>Proyecto y tramitación</b>: el proyecto técnico que exija el ayuntamiento para la licencia o legalización de la obra, con el cumplimiento del Código Técnico de la Edificación (seguridad estructural, salubridad, ahorro de energía, seguridad en caso de incendio y de utilización) y la dirección de obra si procede.</li>
<li><b>Resolver las discrepancias de medidas</b> entre la obra y el modelo (capítulo 13) antes de fijar huecos y carpinterías.</li>
</ol>
<h2>Cómo leer este documento</h2>
<p>Cada dato lleva su origen. Se usan estas etiquetas:</p>
{table(['Etiqueta', 'Significado'], [
    [tag('En obra'), 'Se ve en las fotos de la obra o lo ha medido la propiedad.'],
    [tag('Presupuestado'), 'Está en un presupuesto recibido (PAC26-0052, extras EXT-01, PEB26-0001, PEB26-0005, ELE-01, PN20260783), aceptado o no.'],
    [tag('Decidido'), 'Lo ha decidido la propiedad, sin presupuesto escrito.'],
    [tag('Propuesto'), 'Propuesta de diseño del estudio, sin decidir.'],
    [tag('Pendiente'), 'Falta definirlo, medirlo o confirmarlo.'],
    [tag('Orientativo'), 'Predimensionado o estimación de la propiedad. <b>Ningún técnico lo ha revisado</b>.'],
])}
<p><b>Referencia de ejes.</b> En los planos y tablas, <b>x</b> es el largo de la casa: x = 0 es la fachada lateral de la sala de máquinas (lado del cuarto técnico) y x = 16,33 la fachada lateral del algarrobo. <b>y</b> es el ancho: y = 0 es el <b>frontal A</b> (fachada del ventanal y el porche) e y = 5,83 el <b>frontal B</b> (fachada de la entrada). Las cotas son en metros; las alturas, sobre el terreno exterior junto a la casa salvo que se diga otra cosa.</p>
<p><b>Importes.</b> Todos los importes son <b>sin IVA</b>, tal como figuran en los presupuestos.</p>
''')

# =============================================================== 2 datos generales
rooms = LAY['rooms']
rrows = []
tot = {'pb': 0, 'altell': 0}
hole = (7.7 - 5.7) * (4.53 - 0.3)
for r in rooms:
    a = area(r['poly'])
    note = ''
    if r['name'].startswith('Vinoteca'):
        note = 'Planta diáfana; incluye el hueco de la escalera de caracol (Ø 2,00) y la doble altura (2,00 × 4,23 m)'
    if r['name'].startswith('Suite'):
        note = 'Sobre la cocina y el baño de abajo; asoma a la doble altura con barandilla'
    if r['name'].startswith('Pasillo'):
        note = 'Incluye la pasarela metálica (2,00 × 1,00) junto a la llegada de la escalera'
    xs = [p[0] for p in r['poly']]; ys = [p[1] for p in r['poly']]
    dims = f'{m(max(xs) - min(xs))} × {m(max(ys) - min(ys))}'
    tot[r['lv']] += a
    rrows.append(['Planta baja' if r['lv'] == 'pb' else 'Planta alta', E(r['name']), dims, m(a, 1) + ' m²', E(note)])
sec('2', 'Datos generales', f'''
<h2>Emplazamiento</h2>
<p>Casa aislada en una finca rústica con olivar en el Delta (Lo Molí). Junto a la fachada lateral derecha hay un <b>algarrobo grande</b> que se conserva y en torno al cual se organiza el comedor exterior; delante del frontal A hay un <b>olivo grande</b> que queda dentro de la solera del porche con un alcorque. La finca tiene pozo, caja eléctrica a la entrada y acceso por camino. Los datos catastrales y la situación exacta los aportará la propiedad al arquitecto por separado.</p>
<h2>Dimensiones principales</h2>
{table(['Concepto', 'Medida', 'Origen'], [
    ['Planta exterior de la casa', '16,33 × 5,83 m (fuera de bloque)', tag('En obra') + ' informe de la propiedad (19/11/2026)'],
    ['Ancho interior entre bloques', '5,43 m (≈5,23 m libres con trasdosado de ≈10 cm por cara)', tag('En obra') + ' medido (19/11 y 21/12: 5,40 m)'],
    ['Largo interior entre bloques', '15,93 m en el modelo · <b>16,15 m</b> (21/12) y <b>16,20 m</b> (28/12) medidos', tag('Pendiente') + ' 22–27 cm de diferencia (capítulo 13)'],
    ['Muros', 'Bloque de hormigón de 20 cm', tag('En obra')],
    ['Sala de máquinas (cuarto técnico)', '2,86 m de fondo × 5,83 m, adosada al lateral izquierdo; 2,66 × 5,43 m por dentro del bloque', tag('En obra')],
    ['Suelo interior de la planta baja', '+0,36 m sobre el terreno', tag('Decidido')],
    ['Suelo de la planta alta', '+3,16 m (2,80 m sobre la planta baja)', tag('Decidido')],
    ['Coronación de los muros / cubierta plana', '+6,00 m', tag('Presupuestado') + ' PAC-04.1'],
    ['Cubierta de la sala de máquinas (terraza de la planta alta)', '+3,11 m, 5 cm por debajo del suelo de la planta alta', tag('En obra')],
    ['Altura libre en planta baja bajo la planta alta', '≈2,50 m (2,80 m menos el canto del forjado de madera, a definir)', tag('Orientativo')],
    ['Porche del frontal A', '16,33 × 3,20 m, viga del frente a +2,91 m y durmiente en fachada a +3,16 m', tag('Decidido')],
])}
<h2>Cuadro de superficies útiles (modelo)</h2>
{table(['Planta', 'Estancia', 'Medidas (m)', 'Superficie', 'Notas'], rrows)}
<p class="small">Superficies medidas en el modelo entre caras interiores del bloque (sin descontar trasdosados). Total planta baja ≈{m(tot['pb'], 1)} m²; planta alta ≈{m(tot['altell'], 1)} m² (la doble altura de ≈{m(hole, 1)} m² no cuenta como planta alta). Sala de máquinas ≈{m(2.66 * 5.43, 1)} m² por dentro del bloque. Solera exterior en L de ≈185–200 m² (frontal A y lateral del algarrobo).</p>
''')

# =============================================================== 3 programa
sec('3', 'Programa y distribución', f'''
<p>La distribución que se desarrolla es la variante <b>«R11 · caracol»</b> (plano R11 de la propiedad): planta baja diáfana con cocina, comedor y estar abiertos al ventanal, un baño junto a la sala de máquinas y una escalera de caracol contra el frontal B; planta alta con una suite sobre la cocina, dos dormitorios y un baño, unidos por un pasillo y una pasarela que cruza la doble altura.</p>
<h2>Planta baja (+0,36)</h2>
{table(['Zona', 'Descripción', 'Estado'], [
    ['Vinoteca', 'Mueble vinoteca de 1,80 m contra el muro de la sala de máquinas, junto al frontal A (x 0,30–0,65; y 0,35–2,15).', tag('Decidido')],
    ['Cocina', 'En L: lateral de 2,64 m contra el tabique del baño y frente de 3,20 m contra el frontal B. <b>Isla</b> de 1,80 × 0,90 m con punto de agua y extractor, con tres taburetes. Puerta corredera de 2,00 m al porche en el frontal A (x 3,30–5,30).', tag('Decidido')],
    ['Escalera de caracol', 'Ø ≈2,00 m contra el frontal B (x 5,70–7,70; y 3,53–5,53), una vuelta con 15 tabicas de ≈0,19 m; llega a la pasarela de la planta alta. Bajo la pasarela quedan ≈2,0 m libres sobre los primeros peldaños.', tag('Propuesto') + ' el técnico define giro, peldaños, protecciones y apoyos'],
    ['Entrada', 'Puerta de 0,90 m en el frontal B (x 8,20–9,10, medida en obra: a 8,00 m del lateral izquierdo y 7,25 m del derecho por dentro).', tag('En obra')],
    ['Comedor', 'Mesa de 6 plazas (1,00 × 2,00 m) frente al ventanal de 7 m.', tag('Propuesto')],
    ['Estar', 'Sofá en L contra el frontal B y el lateral del algarrobo; butaca; <b>chimenea de obra</b> en la esquina del frontal A con el lateral del algarrobo (estufa, chimenea o rincón de comedor: por decidir).', tag('Propuesto')],
    ['Ventanal', 'Cristalera de 7,00 × 2,50 m en el frontal A (x 7,70–14,70) que abre la casa al porche.', tag('Decidido')],
    ['Baño de abajo', '2,00 × 3,24 m, entre la sala de máquinas, el frontal B y la cocina. Inodoro y lavabo <b>pegados al muro de la sala de máquinas</b> (inodoro y ≈3,99; lavabo y ≈2,85). <b>Ducha de lado a lado</b> (2,00 × 0,90 m) junto al frontal B con un rociador en cada punta. Puerta de 0,80 m a la cocina y puerta de cristal mate de 0,70 m al exterior (frontal B).', tag('Decidido') + ' 28/12/2026'],
])}
<h2>Planta alta (+3,16)</h2>
{table(['Zona', 'Descripción', 'Estado'], [
    ['Suite', '5,40 × 5,23 m sobre la cocina y el baño de abajo (x 0,30–5,70). Obertura de 2,25 m al frontal A (alféizar a +1,10 sobre el suelo de la planta alta). Puerta de 0,90 m a la terraza sobre la sala de máquinas por el lateral izquierdo. Barandilla de vidrio hacia la doble altura.', tag('Decidido')],
    ['Doble altura', '2,00 × 4,23 m entre la suite y los dormitorios (x 5,70–7,70), sobre el comedor; llega la luz del ventanal arriba.', tag('Decidido')],
    ['Pasarela', 'Plataforma metálica de 2,00 × 1,00 m sobre la escalera (x 5,70–7,70; y 4,53–5,53) con barandilla de barrotes.', tag('Propuesto')],
    ['Pasillo', '8,33 × 1,00 m a lo largo del frontal B (y 4,53–5,53).', tag('Decidido')],
    ['Dormitorio 2', '2,90 × 4,13 m, ventana de 1,40 × 1,20 m al frontal A.', tag('Decidido')],
    ['Dormitorio 3', '2,90 × 4,13 m, ventana de 1,40 × 1,20 m al frontal A.', tag('Decidido')],
    ['Baño de arriba', '2,23 × 4,13 m: bañera de 170 × 75, lavabo de obra e inodoro; balconera de cristal de 0,70 m al frontal A. Sus desagües bajan por la <b>bajante</b> de la esquina del algarrobo con el frontal A (medida en obra).', tag('Decidido')],
    ['Terraza', 'Sobre la sala de máquinas (+3,11), peto de ≈1 m, con salida desde la suite. Desagüe por gárgola hacia la cadena de lluvia de tejas.', tag('En obra') + ' peto e imprimación'],
])}
''')

# =============================================================== 4 estado actual
sec('4', 'Estado actual de la obra (28/12/2026)', f'''
<p>Resumen de lo que se ve en las fotos y el dron del 28/12/2026 y de las visitas anteriores. La Fase 1 de la obra (estructura, aberturas, cubierta y forjado, presupuesto PAC26-0052) está <b>en curso</b>, con fin previsto el 20/12/2026 ya superado.</p>
{table(['Elemento', 'Situación', 'Estado'], [
    ['Cubierta y muros antiguos', 'Cubierta retirada; muros antiguos derribados salvo restos de mampostería y encalado.', tag('En obra')],
    ['Cimentación', 'Zapata corrida de hormigón armado de ≈30 × 40 cm en todo el perímetro, con esperas de pilares. No consta cálculo ni estudio geotécnico.', tag('En obra')],
    ['Muros de bloque', 'Levantados a altura completa en la casa, con zócalo de XPS pegado en la base. Esperas de pilar asomando en la coronación.', tag('En obra')],
    ['Sala de máquinas', 'Muros, forjado de viguetas pretensadas con bovedilla plana, solera con XPS de 40 mm y terraza con peto e imprimación bituminosa (Supermul).', tag('En obra')],
    ['Saneamiento', 'Tubo de saneamiento tendido en zanja a lo largo de la casa, desde la bajante (esquina del algarrobo) hacia la sala de máquinas; desagüe de Ø 40 de la isla con T; tubo del extractor de la isla en diagonal hasta la esquina del frontal B. <b>Sin tapar</b>.', tag('En obra') + ' comprobar pendientes antes de tapar'],
    ['Corrugados', 'Dos corrugados rojos de luz y riego que salen hacia el algarrobo a 1,56 m del frontal A.', tag('En obra')],
    ['Relleno interior', 'Relleno de piedra y tierra, con <b>escombro mezclado</b> en zonas, pendiente de nivelar y compactar.', tag('Pendiente') + ' sustituir por zahorra compactada'],
    ['Solera del porche', 'Recinto relleno de piedra junto al olivo, con la armadura de un pilar.', tag('En obra')],
    ['Árboles', 'Relleno de piedra y escombro hasta el tronco del algarrobo y del olivo.', tag('Pendiente') + ' liberar los troncos'],
])}
<div class="grid3">
{foto('obra-168-dron-cenital')}{foto('obra-165-dron-oblicua')}{foto('obra-181-vista-planta-baja')}
{foto('obra-148-fachada-larga-esperas')}{foto('obra-147-muros-altos-xps')}{foto('obra-185-vista-algarrobo')}
</div>
''')

# =============================================================== 5 evolución
EVO = [
    ('Antes de la obra', 'La casa de campo original: muros de mampostería encalados, el algarrobo junto al lateral y los olivos delante.', ['casa-entre-olivos', 'casa-frontal-b-1', 'casa-algarrobo-lateral']),
    ('21/10/2026 · Retirada de la cubierta', 'Se quita la cubierta: los muros encalados quedan al aire, con viguetas pretensadas todavía puestas y el escombro dentro. El anexo conserva la cubierta ondulada y los depósitos.', ['obra-16-dron-cenital', 'obra-01-cubierta-retirada', 'obra-05-frontal-b-alto', 'obra-07-cocina-chimenea', 'obra-13-coronacion', 'obra-18-dron-alto']),
    ('11/11/2026 · Vaciado y zanjas de cimentación', 'Interior vaciado y nivelado; zanjas de cimentación con la armadura puesta en todo el perímetro. Siguen en pie el bloque del baño antiguo, el muro de piedra y el muro encalado con la puerta.', ['obra-20-zanjas-y-bano', 'obra-22-muro-y-zanja', 'obra-24-zanja-y-acopio', 'obra-26-zanjas-esquina', 'obra-30-zanja-bajo-olivo', 'obra-34-zanja-olivo']),
    ('16/11/2026 · Zapata hormigonada', 'Se hormigona la zapata corrida con las esperas de los pilares y se colocan los primeros bloques. Acopio de grava y palés de bloque de 20.', ['obra-37-esperas-esquina', 'obra-38-zapata-frontal-b', 'obra-41-zapata-esperas', 'obra-44-zanja-esquina-algarrobo', 'obra-46-esperas-en-fila', 'obra-49-arranque-pilar']),
    ('19–20/11/2026 · Muros de bloque', 'Muros nuevos de bloque de 20 en el extremo de la sala de máquinas, con pilares armados en los huecos; interior relleno de piedra, tierra y escombro. El dron muestra el perímetro de zapatas completo.', ['obra-66-dron-cenital', 'obra-51-muros-bloque', 'obra-53-muros-bloque-3', 'obra-56-muro-alto-pilares', 'obra-59-albanil-hilada', 'obra-62-relleno-interior']),
    ('26/11/2026 · Altura completa y forjado de la caseta', 'Los muros del extremo llegan a la altura completa. La caseta del cuarto técnico recibe el forjado de viguetas pretensadas con bovedilla cerámica plana, apuntalado.', ['obra-67-muros-atardecer', 'obra-69-recinto-interior', 'obra-71-caseta-puerta', 'obra-72-forjado-desde-abajo', 'obra-76-muro-esperas', 'obra-79-apuntalando']),
    ('27/11/2026 · Peto de la terraza y XPS', 'Se levanta el peto de la terraza sobre la caseta y se coloca XPS en vertical al pie de sus muros. Poda del algarrobo.', ['obra-83-caseta-peto', 'obra-85-caseta-xps', 'obra-88-poda-algarrobo', 'obra-89-peto-terraza', 'obra-91-muros-viejos-vaciado', 'obra-94-terraza-peto-bloques']),
    ('03/12/2026 · Derribo y solera de la caseta', 'Derribo del muro viejo junto al algarrobo. Solera de la caseta hormigonada sobre XPS ChovAFOAM de 40 mm, con el mallazo apoyado directamente sobre el XPS.', ['obra-96-derribo-muro-viejo', 'obra-95-frontal-b-acopio', 'obra-97-caseta-solera-ventanas', 'obra-98-xps-etiqueta', 'obra-100-solera-caseta', 'obra-105-xps-mallazo-solera']),
    ('08/12/2026 · Imprimación de la terraza', 'Terraza de la caseta con imprimación bituminosa Supermul en el suelo y el peto (no apta para quedar a la intemperie). Derribo del muro encalado del frontal B; muro nuevo con pilares en los huecos.', ['obra-112-terraza-impermeabilizada', 'obra-107-supermul-etiqueta', 'obra-114-terraza-esquina-peto', 'obra-109-muro-piedra-xps', 'obra-110-pilar-peto', 'obra-111-muro-nuevo-pilares']),
    ('15/12/2026 · Murete de la solera exterior', 'Murete perimetral de bloque con zuncho armado que encierra la solera exterior; relleno de piedra y escombro mezclado que llega hasta los troncos del algarrobo y del olivo.', ['obra-118-murete-zuncho-algarrobo', 'obra-117-algarrobo-relleno', 'obra-121-olivo-relleno-murete', 'obra-125-algarrobo-relleno-tronco', 'obra-127-muros-bloque-caseta', 'obra-128-murete-zuncho']),
    ('21/12/2026 · Muros subiendo y zócalo de XPS', 'Los muros de la casa suben; zócalo de XPS pegado en la base por dentro y por fuera con adhesivo Ecolanic; mortero M7,5 acopiado. Esperas de pilar asomando sobre los muros.', ['obra-135-interior-muros-altos', 'obra-133-interior-escombro-xps', 'obra-137-interior-esperas', 'obra-139-adhesivo-xps', 'obra-141-andamio-xps-exterior', 'obra-147-muros-altos-xps']),
    ('28/12/2026 · Muros terminados y saneamiento', 'Muros a altura completa con las esperas de pilar arriba; saneamiento, extractor y desagüe de la isla tendidos en la zanja sin tapar; murete con XPS; marcas azules de los focos cada 1,80 m en la fachada de la entrada.', ['obra-168-dron-cenital', 'obra-148-fachada-larga-esperas', 'obra-151-coronacion-muro', 'obra-152-zanja-saneamiento', 'obra-164-muro-algarrobo-xps', 'obra-165-dron-oblicua']),
]
evo_html = ''
for tit, txt, ids in EVO:
    evo_html += f'<div class="evo"><h2>{E(tit)}</h2><p>{E(txt)}</p><div class="grid3">{"".join(foto(i) for i in ids)}</div></div>'
sec('5', 'Evolución de la obra', f'''
<p>Selección de las fotos de la propiedad en cada visita, de la casa original al estado del 28/12/2026. El archivo completo (más de 200 fotos) está en el estudio 3D, en «Referencias».</p>
{evo_html}
''')

# =============================================================== 5 (antes de estructura) — no
# =============================================================== 6 estructura
pred = re.search(r'^## Comprobaciones de estructura.*?$(.*)', MEM, re.S | re.M).group(1)
prow = [l for l in pred.splitlines() if l.startswith('|')][2:]
prow = [[md_inline(c.strip()) for c in l.strip('|').split('|')] for l in prow]
sec('6', 'Estructura', f'''
<p>Sistema de <b>muros de carga de bloque de hormigón de 20 cm</b> sobre zapata corrida, con pilares armados dentro de los huecos del bloque, cinturón de hormigón armado en la coronación, cubierta plana de vigas de hormigón con revoltón cerámico y forjado de madera en la planta alta. El gran hueco del ventanal (7 m) se salva con un zuncho de 40 × 70 cm.</p>
<h2>Elementos estructurales</h2>
{mem_table(3)}
<h2>Pilares: lo que se sabe y lo que falta</h2>
{table(['Pilar', 'Posición', 'Origen', 'Estado'], [
    ['Esquinas de la casa (4)', 'En las cuatro esquinas, dentro del hueco del bloque', 'Indicación de la propiedad y fotos de esperas en esquina (obra-134, obra-37)', tag('En obra')],
    ['Esquinas de la sala de máquinas (2)', 'Esquinas exteriores del cuarto técnico', 'Fotos (obra-110: espera en la esquina del peto)', tag('En obra')],
    ['Pilares intermedios', '«Cada 5 bloques (≈2 m)», según la propiedad', 'Indicación de la propiedad (22/12/2026)', tag('Pendiente') + ' posiciones sin medir'],
    ['Esperas vistas en el frontal B (2)', 'x ≈ 10,9 y x ≈ 13,75 (≈5,4 y ≈2,6 m de la esquina del algarrobo)', 'Foto obra-148 (±0,15 m)', tag('En obra') + ' están a ≈2,85 m entre sí, no a 2 m'],
    ['Jambas del ventanal (2)', 'x ≈ 7,55 y x ≈ 14,85, a cada lado del hueco de 7 m', 'Predimensionado orientativo: ≈16 t por jamba', tag('Orientativo') + ' recomendado pilar de HA y zapata ensanchada'],
    ['Porche (6)', 'A 3,00 m del frontal A: x = 0,40 · 3,50 · 6,60 · 9,85 · 13,10 · 16,10', 'Decisión de la propiedad', tag('Decidido') + ' zapatas aisladas a definir'],
])}
<p>En los planos <b>E-01</b> y <b>E-02</b> se dibujan solo los pilares conocidos (esquinas y esperas vistas) y los recomendados por el predimensionado. <b>Hay que levantar en obra la posición de todos los pilares intermedios</b> y su armado antes de calcular el zuncho y el cinturón: la separación vista en el frontal B (≈2,85 m) no coincide con la regla de «cada 5 bloques».</p>
<div class="grid2">
<figure><img src="file://{AP}/axo-A.png"/><figcaption>Maqueta estructural desde el frontal A: zuncho del ventanal (rojo), pilares de jamba recomendados, pilares de esquina (negro), esperas vistas (azul), cinturón (naranja), zapata y porche.</figcaption></figure>
<figure><img src="file://{AP}/axo-B.png"/><figcaption>Desde el frontal B: esperas vistas en obra, forjado de madera de la planta alta, pasarela y mástil de la escalera de caracol.</figcaption></figure>
</div>
<h2>Predimensionado orientativo (sin revisar por un técnico)</h2>
<p class="warn">Cálculo aproximado preparado por la propiedad con ayuda de una IA (22/12/2026), con hipótesis propias: bloque de 6 N/mm², cubierta de ≈5 kN/m², vigas transversales. <b>Ningún técnico lo ha revisado y no sirve para construir.</b> Se incluye solo para orientar las preguntas al técnico.</p>
{table(['Elemento', 'Resultado orientativo', 'A comprobar'], prow)}
<h2>Preguntas para el técnico de estructuras</h2>
<ol class="enc">
<li>¿Quién dimensionó la zapata de ≈30 × 40 cm y con qué dato del terreno? ¿Lleva hormigón de limpieza? ¿Hace falta un estudio geotécnico?</li>
<li>¿Qué armado tienen los pilares del hueco del bloque y con qué se han rellenado (mortero u hormigón)? ¿Dónde están todos?</li>
<li>¿Qué es exactamente el «triple armado» del zuncho de 40 × 70 (PAC-03), con qué apoyos y qué flecha tendrá? ¿Admite el vidrio del ventanal esa flecha?</li>
<li>¿Hace falta un pilar de hormigón armado en cada jamba del ventanal y una zapata ensanchada debajo?</li>
<li>¿Qué vigueta y qué intereje lleva la cubierta de vigas de hormigón con revoltón terracota visto (PAC-06)? Ficha de autorización de uso.</li>
<li>Escuadría, separación y anclaje de las vigas de madera de la planta alta (PAC-08); apoyo junto a la doble altura.</li>
<li>Apoyo de la pasarela metálica y del mástil de la escalera de caracol; zapata del porche y unión de su viga con la fachada.</li>
<li>¿Hace falta armadura horizontal en los muros (cada cierto número de hiladas) y cómo se une el cinturón con los pilares?</li>
</ol>
<div class="grid3">
{foto('obra-134-esquina-espera-pilar')}{foto('obra-137-interior-esperas')}{foto('obra-111-muro-nuevo-pilares')}
{foto('obra-46-esperas-en-fila')}{foto('obra-38-zapata-frontal-b')}{foto('obra-84-bovedilla-caseta')}
</div>
''')

# =============================================================== 6 saneamiento
sec('7', 'Saneamiento, desagües y pluviales', f'''
<h2>Red interior de fecales y grises</h2>
<p>La red tendida en obra va enterrada bajo la solera de la planta baja. Recorre la casa a lo largo, desde la <b>bajante</b> de la planta alta (esquina del frontal A con el lateral del algarrobo) hasta la <b>sala de máquinas</b>, por donde sale. En el camino recoge el desagüe de la isla con una T. El baño de abajo se conecta con desagües nuevos pegados al muro de la sala de máquinas. Diámetros: solo el de la isla se ha leído en el tubo (PVC-U DN 40); los demás son estimaciones por comparación en las fotos.</p>
{table(['N.º', 'Elemento', 'Ø', 'Posición', 'Dato'], [
    ['1', 'Saneamiento general', '≈ 110', 'De la bajante (2) a la sala de máquinas, por la zanja; sale por el muro de la sala de máquinas (9)', 'Visto (dron y fotos) ±0,30'],
    ['2', 'Bajante de la planta alta', '≈ 110', '2,44 m del frontal A · 2,88 m del frontal B (cara de bloque). En su base, injerto en T con un ramal de Ø 40 que viene del muro', tag('Medido') + ' 28/12'],
    ['3', 'Corrugados de luz y riego', 'sin leer', '1,56 m del frontal A; salen al algarrobo por el lateral derecho', tag('Medido') + ' 28/12'],
    ['4', 'Extractor de la isla (aire, no agua)', '≈ 125', 'Sale a 4,33 m del muro de la sala de máquinas y 2,40 m del frontal B; va por el suelo en diagonal hasta la esquina del frontal B con la sala de máquinas (10)', tag('Medido') + ' 28/12'],
    ['5', 'Desagüe de la isla', '40', 'PVC-U DN 40 (leído) con codo y T al saneamiento', 'Fotos ±0,20'],
    ['6', 'Desagüe del inodoro', '110', 'Pegado al muro de la sala de máquinas (x ≈ 0,50) desde el inodoro (y ≈ 3,99) hasta el saneamiento (y ≈ 2,10)', tag('Pendiente') + ' previsto, a replantear con el fontanero'],
    ['7', 'Desagüe del lavabo', '40', 'T con el del inodoro a y ≈ 2,85', tag('Pendiente') + ' previsto'],
    ['8', 'Ducha de lado a lado', 'a definir', 'Sumidero lineal junto al frontal B (y ≈ 5,45) y unión con el del inodoro', tag('Pendiente') + ' previsto'],
    ['9', 'Salida del saneamiento', '—', 'Por el muro de la sala de máquinas, y ≈ 2,10; destino (fosa nueva) sin definir', 'Fotos'],
    ['10', 'Salida del extractor', '—', 'Esquina del frontal B con la sala de máquinas', 'Estimado ±0,30'],
    ['—', 'Tercera T', '—', 'Hay otra unión en T en la zanja (foto obra-180) sin situar', tag('Pendiente')],
])}
<h2>Puntos a resolver por el técnico</h2>
<ol class="enc">
<li>Comprobar pendientes (mínimo 2 % en la red enterrada), diámetros y uniones <b>antes de tapar la zanja</b>; prueba de estanqueidad.</li>
<li>Ventilación de la red (primaria por la bajante hasta cubierta) y sifones; registros accesibles en los cambios de dirección y en la salida.</li>
<li>Desagües del baño de abajo con inodoro y lavabo contra el muro de la sala de máquinas y ducha de lado a lado con sumidero lineal y dos rociadores; impermeabilización de la ducha bajo el microcemento.</li>
<li>Desagües de la cocina (frente y lateral) además de la isla: hoy solo se ve el de la isla.</li>
<li>Lavadora y lavadero en la sala de máquinas, ducha del cuarto técnico y ducha exterior bajo el olivo (incluidas en PEB5-05).</li>
<li><b>Fosa séptica nueva</b> (PEB-01 y PEB-02): tipo, capacidad, ubicación, distancia al pozo y a la casa, acceso para el vaciado y vertido del efluente.</li>
<li><b>Debajo de la escalera de caracol no se pone ninguna arqueta</b> (decisión de la propiedad, 28/12/2026).</li>
</ol>
<h2>Pluviales y fosa antigua</h2>
<p>La cubierta plana se resuelve con un perímetro de recogida de aguas e impermeabilización (PAC-07) y <b>tres bajantes de pluviales</b>: dos en la cubierta y una en la terraza (PEB5-19), con posición por definir. La propiedad quiere llevar el agua de lluvia al <b>aljibe</b> y no al campo. En la esquina del frontal B con la sala de máquinas va una <b>cadena de lluvia de tejas árabes</b> que recoge la terraza por una gárgola y cae hasta una arqueta con rejilla y un tubo enterrado al registro del aljibe.</p>
<p>La <b>fosa séptica antigua</b> (bajo el baño antiguo) se recupera como aljibe de pluviales para riego, con registro estanco de ≈60 × 60 cm en la sala de máquinas, bomba sumergible, filtro y salida al goteo (F2-02). Su desagüe se ha medido a 1,12 m de la puerta del cuarto técnico. Posición, medidas, capacidad y estado de la fosa <b>sin comprobar</b>: hay que vaciarla con gestor autorizado, limpiarla, desinfectarla, probar la estanqueidad, anular la entrada de aguas negras y prever rebosadero; el suelo sobre la fosa necesita losa calculada. Agua no potable.</p>
<p>La solera exterior del frontal A y del lateral lleva <b>canaleta lineal</b> en el borde exterior con pendiente del 1,5–2 % desde la fachada (propuesta). El depósito de agua potable de 12.000 l va enterrado junto a la sala de máquinas (capítulo 8).</p>
<div class="grid3">
{foto('obra-152-zanja-saneamiento')}{foto('obra-171-tubo-muro-ramal')}{foto('obra-176-saneamiento-ramal')}
{foto('obra-173-extractor-desague-isla')}{foto('obra-177-desague-isla')}{foto('obra-180-saneamiento-t')}
{foto('obra-155-esquina-bajante')}{foto('obra-178-corrugados-algarrobo')}{foto('obra-174-esquina-tubos')}
</div>
''')

# =============================================================== 7 instalaciones
ele = next(p for p in PART if p[0] == 'ELE-01')
sec('8', 'Instalaciones', f'''
<p>El cuadro completo de calidades de instalaciones está en el capítulo 9 (memoria de calidades, apartado 9.9).</p>
<h2>Electricidad</h2>
<p><b>Acometida</b> (ELE-01, Montsià Elèctric, {eur(ele[3])} pactados): {E(ele[1])}. Pendiente: confirmar la sección del cable para la distancia real (puede hacer falta 50 mm²) y la toma de tierra de la casa. La <b>instalación interior</b> (PEB5-04) prevé 38 enchufes, 30 puntos de luz, 20 interruptores y cuadro a normativa con toma de tierra, más la alimentación de la bomba.</p>
<h2>Iluminación exterior</h2>
<p>17 focos empotrados de suelo (EfectoLED ref. 6181, inox, IP67, IK10, GU10) con el haz <b>de abajo arriba</b> sobre la fachada: 3 en el algarrobo, 4 en el frontal A y 10 en la fachada de la entrada (frontal B), a 0,30 m de la fachada. En la entrada van a 0,40 m de cada lado del hueco de la puerta y desde ahí cada 1,80 m en los dos sentidos, con las dos esquinas a 1,60 m: desde la esquina del algarrobo, a 1,60 · 3,40 · 5,20 · 7,00 m, puerta (7,40–8,30), 8,70 · 10,50 · 12,30 · 14,10 · 15,90 · 17,70 m, y la pared del final de la sala de máquinas a 19,30 m. Hay que dejar los tubos <b>antes de hormigonar la solera</b>. Interior: tiras LED de 24 V, 2700 K, CRI ≥ 90 sobre las vigas. Comedor exterior bajo el algarrobo con una lámpara de cúpula (anclaje sin resolver).</p>
<h2>Agua</h2>
<p>Zanja y tubo desde el pozo y la caja eléctrica (ZAN-01). Depósito enterrado DE12000 de Hidroserver (PN20260783): 12.000 l, Ø 2,45 × 2,94 m, poliéster con fibra de vidrio y resina alimentaria, boca de hombre de 600 mm con T de venteo; propuesto junto a la sala de máquinas (lado izquierdo) a ≈2,3 m de su cimentación. Fría y caliente, termo, bomba de presión y desagües (PEB5-05).</p>
<h2>Clima, ACS y domótica</h2>
<p>Aerotermia para calefacción y agua caliente (≈8.000 € estimados por la propiedad, sin presupuesto). Si se pone suelo radiante, el XPS de la solera debería ser de 50–60 mm. Domótica KNX y alarma Ajax, sin presupuesto.</p>
''')

# =============================================================== 9 memoria de calidades
MEM_TIT = re.findall(r'^## (\d+)\. (.*)$', MEM, re.M)
mem_intro = re.search(r'^Estado a (.*?)$', MEM, re.M).group(0)
mem_body = ''.join(f'<h2>9.{n} {E(t)}</h2>' + mem_table(n) for n, t in MEM_TIT)
sec('9', 'Memoria de calidades', f'''
<p>{E(mem_intro)} Recoge lo que se ve en obra, lo que dicen los presupuestos y lo que ha decidido la propiedad, partida por partida. <b>No es un proyecto técnico</b>: las soluciones estructurales, de aislamiento y de impermeabilización las tiene que validar el técnico. Importes sin IVA.</p>
{mem_body}
<h2>Imagen buscada</h2>
<p>Casa encalada mediterránea, cal muy clara, suelo de microcemento terracota claro, techos de revoltón terracota visto entre vigas de hormigón en gris cemento, carpintería en azul humo (Pantone 17-4412 TCX Smoke Blue), madera y fibras naturales.</p>
<div class="grid3">{render('cr-01-comedor')}{render('cr-02-cocina')}{render('v07-salon-ventanal')}</div>
''')

# =============================================================== 9 carpinterías
wall_name = {'muro-A': 'Frontal A', 'muro-B': 'Frontal B', 'muro-izquierdo': 'Lateral izquierdo (sala de máquinas)', 'muro-derecho': 'Lateral del algarrobo'}
crow = []
for o in LAY['openings']:
    if o['wall'] not in wall_name:
        continue
    s0 = 0.15 + o['off']
    lv = 'Planta alta' if o['sill'] >= 2.8 else 'Planta baja'
    sill_txt = m(o['sill'] - 2.8) + ' sobre planta alta' if o['sill'] >= 2.8 else m(o['sill'])
    crow.append([E(o['label']), wall_name[o['wall']], lv, f'{m(s0)}–{m(s0 + o["w"])}', f'{m(o["w"])} × {m(o["h"])}', sill_txt, E(o.get('sys') or o['kind'])])
irow = [[E(o['label']), f'{m(o["w"])} × {m(o["h"])}', E(o.get('sys') or '')] for o in LAY['openings'] if o['wall'] not in wall_name]
sec('10', 'Carpinterías y huecos', f'''
<p>Calidades de las carpinterías: capítulo 9, apartado 9.6.</p>
<h2>Huecos de fachada (modelo)</h2>
{table(['Hueco', 'Fachada', 'Planta', 'Posición (m)', 'Ancho × alto', 'Alféizar', 'Sistema'], crow)}
<p class="small">Posición medida a lo largo de la fachada desde la esquina exterior del lado de la sala de máquinas (frontales) o desde el frontal A (laterales). El frontal A no cuadra todavía con lo medido en obra (capítulo 13): no encargar carpinterías con estas medidas.</p>
<h2>Puertas interiores</h2>
{table(['Puerta', 'Ancho × alto', 'Sistema'], irow)}
''')

# =============================================================== 11 exterior
por = OUT['porches'][0]
sec('11', 'Exterior', f'''
<p>Calidades del exterior: capítulo 9, apartado 9.8.</p>
<h2>Porche</h2>
<p>Porche mediterráneo a lo largo de toda la solera del frontal A: 16,33 × 3,20 m, seis pilares de obra encalados de 40 × 40 cm a 3,00 m de la fachada (x = {' · '.join(m(p[0]) for p in por['posts'])}), viga de madera en el frente a +{m(por['hFront'])} m y durmiente en la fachada a +{m(por['hWall'])} m, cubierta de cañizo. Sin presupuesto propio.</p>
<h2>Elementos exteriores propuestos</h2>
{table(['Elemento', 'Descripción', 'Estado'], [
    ['Solera en L', 'Tramo de 6 m frente al ventanal y tramo de 4 m junto al lateral del algarrobo, al mismo nivel, con zona permeable de Ø 3 m en el alcorque del algarrobo', tag('Decidido')],
    ['Transición de grava', 'Borde de grava de 0,50 m entre la solera y la tierra; también a lo largo del frontal B y la entrada', tag('Propuesto')],
    ['Jardín seco', 'Xerojardinería en la entrada (lavanda, stipa…) con paseos de losas a la puerta de entrada y a la puerta del baño', tag('Propuesto')],
    ['Comedor exterior', 'Bajo el algarrobo, con lámpara de cúpula de metal oscuro (anclaje sin resolver)', tag('Propuesto')],
    ['Cadena de lluvia', 'De tejas árabes en zigzag en la esquina del frontal B con la sala de máquinas', tag('Propuesto')],
    ['Depósito de agua', '12.000 l enterrado junto a la sala de máquinas', tag('Presupuestado')],
])}
<div class="grid3">{render('v02b-fachada-a')}{render('v04b-porche-estar')}{render('v06-desde-comedor')}</div>
''')

# =============================================================== 12 presupuestos
prow2 = [[E(p[0]), E(p[1]), E(p[2] or '—'), eur(p[3]) if p[3] else 'sin precio'] for p in PART]
sec('12', 'Partidas presupuestadas', f'''
<p>Partidas de los presupuestos recibidos, tal como figuran en la gestión de la obra (importes sin IVA). Sirven para saber qué está previsto y con qué alcance; <b>no todas están aceptadas</b> y algunas se solapan (por ejemplo, los extras EXT-01 sustituyen parte de PAC26-0052 y del presupuesto PEB26-0001). El arquitecto debe revisar que el proyecto cubra todo lo que falta.</p>
{table(['Código', 'Descripción', 'Proveedor', 'Importe'], prow2, 'part')}
<h2>Lo que falta presupuestar</h2>
<ul><li>Aislamiento de la cubierta plana (XPS 6–8 cm recomendado).</li><li>Carpinterías exteriores (ventanal de 7 m, puertas y ventanas) y vidrios.</li><li>Escalera de caracol y pasarela metálica.</li><li>Aerotermia, suelo radiante si se decide, domótica KNX y alarma Ajax.</li><li>Porche (pilares, viga, cañizo) y escalera de la solera.</li><li>Iluminación exterior (17 focos) y su canalización.</li><li>Honorarios técnicos, licencia y tasas.</li></ul>
''')

# =============================================================== 13 medidas
sec('13', 'Medidas tomadas en obra y discrepancias', f'''
{table(['Fecha', 'Medida', 'Comentario'], [
    ['19/11/2026', 'Casa 16,33 × 5,83 m por fuera; ancho 5,43 m por dentro del bloque. Cuarto técnico 2,66 × 5,43 m por dentro', 'Base del modelo'],
    ['21/12/2026', 'Largo interior 16,15 m (8,00 + 0,90 + 7,25 desde la entrada); ancho 5,40 m', '<b>22 cm más que el modelo</b> (15,93 m entre bloques)'],
    ['21/12/2026', 'Frontal A: 1,80 m de muro entre la esquina de la chimenea y el ventanal; 1,97 m entre el ventanal y la puerta de la cocina', 'No cuadra con el modelo'],
    ['21/12/2026', 'Puerta del cuarto técnico de 0,90 m a 0,52 m del muro, umbral a 0,40 m; desagüe de la fosa a 1,12 m de la puerta', ''],
    ['28/12/2026', 'Bajante a 2,44 m del frontal A y 2,88 m del frontal B (con el tubo de Ø 110 suman los 5,43 m)', 'Cuadra con el ancho'],
    ['28/12/2026', 'Extractor de la isla a 4,33 m de la pared de la sala de máquinas y 2,40 m del frontal B; desagüe de Ø 40 al lado', ''],
    ['28/12/2026', 'Corrugados de luz y riego a 1,56 m del frontal A', ''],
    ['28/12/2026', 'Interior de la planta baja completa: 16,20 m', '27 cm más que el modelo'],
    ['28/12/2026', 'Frontal A: 1,86 m del ventanal a la pared; puerta de la cocina de 1,98 m de bloque a bloque; 3,16 m de la puerta a la pared de la sala de máquinas', 'El modelo tiene 1,43 m y 2,00 m'],
])}
<h2>Qué hay que resolver</h2>
<ul>
<li><b>Largo interior</b>: el modelo tiene 15,93 m entre bloques; en obra se han medido 16,15 m y 16,20 m. Hay que averiguar en qué extremo están los 22–27 cm (lado del algarrobo o de la sala de máquinas) antes de fijar huecos.</li>
<li><b>Frontal A</b>: con 3,16 + 1,98 + 7,00 + 1,86 = 14,00 m quedarían ≈2,2 m de muro sin explicar entre la puerta de la cocina y el ventanal (en el modelo, 2,40 m). Hay que medir el frontal A completo de esquina a esquina, con todos los tramos.</li>
<li><b>Pilares</b>: medir la posición de todas las esperas y pilares de los cuatro muros (capítulo 6).</li>
<li><b>Saneamiento</b>: medir el recorrido real de la zanja, el desagüe de la isla, la salida del extractor y la tercera T.</li>
</ul>
''')

# =============================================================== 14 pendientes
pr = {'alta': 0, 'media': 1, 'baja': 2}
prows = [[f'<span class="pri {p["prioridad"]}">{p["prioridad"]}</span>', E(p['tema']), E(p['quien']), f'<b>{E(p["titulo"])}</b><br/><span class="small">{E(p["detalle"])}</span>'] for p in sorted(PEND, key=lambda p: pr[p['prioridad']])]
urg = re.search(r'^## Lo más urgente.*?$(.*?)(?=^---|^## )', MEM, re.S | re.M).group(1)
urg_items = [md_inline(re.sub(r'^\d+\.\s*', '', l.strip())) for l in urg.splitlines() if re.match(r'^\d+\.', l.strip())]
sec('14', 'Pendientes y decisiones abiertas', f'''
<h2>Lo más urgente</h2>
<ol class="enc">{''.join(f'<li>{u}</li>' for u in urg_items)}</ol>
<h2>Lista completa de pendientes ({len(PEND)})</h2>
{table(['Prioridad', 'Tema', 'Quién', 'Pendiente'], prows, 'pend')}
''')

# =============================================================== 15 planos (índice)
PLANOS = [
    ('P-01', 'Planta baja · distribución', 'planta-pb.svg', 'Estudio 3D'),
    ('P-02', 'Planta alta · distribución', 'planta-altell.svg', 'Estudio 3D'),
    ('P-01c', 'Planta baja · cotas', 'cotas-pb.svg', 'Estudio 3D'),
    ('P-02c', 'Planta alta · cotas', 'cotas-altell.svg', 'Estudio 3D'),
    ('AL-01', 'Alzado del frontal B (entrada)', 'alzado-frontal-B.svg', 'Estudio 3D'),
    ('AL-02', 'Alzado del frontal A (ventanal)', 'alzado-frontal-A.svg', 'Estudio 3D'),
    ('AL-03', 'Alzado lateral izquierdo (sala de máquinas)', 'alzado-lateral-izquierdo.svg', 'Estudio 3D'),
    ('AL-04', 'Alzado lateral del algarrobo', 'alzado-lateral-derecho.svg', 'Estudio 3D'),
    ('E-01', 'Estructura · cimentación, muros y pilares', 'E-01.svg', 'Este anteproyecto'),
    ('E-02', 'Estructura · forjados y cubierta', 'E-02.svg', 'Este anteproyecto'),
    ('S-01', 'Desagües · saneamiento interior', 'S-01.svg', 'Este anteproyecto'),
    ('S-02', 'Desagües · pluviales, exterior y depósitos', 'S-02.svg', 'Este anteproyecto'),
]
sec('15', 'Planos', f'''
<p>Los planos van a continuación en hojas A3 apaisadas. Las plantas y los alzados salen del estudio 3D de la casa (escala 1:75 en A3); los planos de estructura y desagües se han dibujado para este anteproyecto con los datos de obra. Todos son <b>esquemas de trabajo</b>: no son planos de ejecución.</p>
{table(['Plano', 'Título', 'Origen'], [[f'<b>{c}</b>', E(t), E(o)] for c, t, f, o in PLANOS])}
''')

plan_pages = []
for c, t, f, o in PLANOS:
    svg = f'<img src="file://{AP}/{f}"/>'
    own = f in ('E-01.svg', 'E-02.svg', 'S-01.svg', 'S-02.svg')
    if own:
        plan_pages.append(f'<section class="a3 own">{svg}</section>')
    else:
        plan_pages.append(f'''<section class="a3"><div class="a3head"><img src="{LOGO}"/><div><b>{c}</b> · {E(t)}</div><div class="r">Anteproyecto · Casa Vinallop · Lo Molí · Delta · {FECHA}</div></div><div class="a3body">{svg}</div><div class="a3foot">Plano del estudio 3D. Documento de trabajo para el arquitecto, no es proyecto de ejecución: medidas a comprobar en obra.</div></section>''')

# =============================================================== 16 renders
rd = ''.join(render(r['id']) for r in REND)
render_sec = f'''<section class="renders"><h1><span class="n">16</span>Renders</h1>
<p>Vistas del estudio 3D de la casa en su variante «R11 · caracol» (renders de día). Los materiales, el mobiliario y la iluminación son propuestas de ambiente para transmitir la idea, no definiciones de proyecto.</p>
<div class="grid2 rgrid">{rd}</div></section>'''
toc.append(('16', 'Renders'))

refs = f'''<section><h1><span class="n">17</span>Bocetos y referencias de la propiedad</h1>
<div class="grid4">{foto('boceto-planta-baja')}{foto('boceto-altell')}{foto('boceto-frontal-a')}{foto('boceto-frontal-b')}</div>
<div class="grid2">{foto('render-referencia')}{foto('cadena-lluvia-tejas')}</div>
<p class="small">Los bocetos son de la propiedad y anteriores a la variante «R11 · caracol»: algunas medidas y huecos han cambiado (por ejemplo, el ventanal pasó de 9 m a 7 m y la escalera recta a caracol).</p></section>'''
toc.append(('17', 'Bocetos y referencias de la propiedad'))

toc_html = '<section class="toc"><h1>Índice</h1><ol>' + ''.join(f'<li><span class="n">{n}</span>{E(t)}</li>' for n, t in toc) + '</ol>' + \
    '<h2>Planos (A3)</h2><ul class="tocpl">' + ''.join(f'<li><b>{c}</b> {E(t)}</li>' for c, t, f, o in PLANOS) + '</ul></section>'

CSS = '''
@page { size: A4; margin: 16mm 15mm 17mm 15mm; }
@page a3 { size: A3 landscape; margin: 0; }
@page cover { size: A4; margin: 0; }
* { box-sizing: border-box; }
body { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1f2320; font-size: 9.2pt; line-height: 1.42; margin: 0; }
section { break-before: page; }
.cover { page: cover; height: 297mm; padding: 22mm 20mm 16mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
.cover .logo { width: 92mm; margin-top: 6mm; }
.ctitle { font-size: 34pt; font-weight: 700; letter-spacing: .04em; margin-top: 12mm; color: #1b2f8c; text-transform: uppercase; }
.csub { font-size: 15pt; margin-top: 2mm; color: #333; }
.cline { width: 40mm; height: 1.2mm; background: #1b2f8c; margin: 7mm 0; }
.cdesc { font-size: 10.5pt; color: #444; max-width: 150mm; }
.cimg { width: 160mm; height: 78mm; object-fit: cover; margin-top: 9mm; border-radius: 1.5mm; }
.cmeta { display: flex; gap: 14mm; margin-top: 8mm; font-size: 9pt; color: #444; }
.cmeta b { display: block; color: #1b2f8c; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .08em; }
.cwarn { margin-top: auto; font-size: 8pt; color: #7a2a1f; border: .3mm solid #e2b3aa; background: #fdf3f1; padding: 3mm 4mm; border-radius: 1mm; max-width: 165mm; }
h1 { font-size: 17pt; color: #1b2f8c; margin: 0 0 4mm; padding-bottom: 2mm; border-bottom: .5mm solid #1b2f8c; }
h1 .n { display: inline-block; min-width: 10mm; color: #9aa6d6; }
h2 { font-size: 11.5pt; margin: 6mm 0 2mm; color: #1f2320; break-after: avoid; }
p { margin: 0 0 2.4mm; }
table { width: 100%; border-collapse: collapse; margin: 2mm 0 4mm; font-size: 8.2pt; }
thead { display: table-header-group; }
th { text-align: left; background: #eef0f8; color: #1b2f8c; font-weight: 700; padding: 1.4mm 1.6mm; border-bottom: .4mm solid #1b2f8c; }
td { padding: 1.3mm 1.6mm; border-bottom: .2mm solid #d9dbe3; vertical-align: top; }
tr { break-inside: avoid; }
.tag { display: inline-block; font-size: 6.8pt; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; padding: .2mm 1.2mm; border-radius: .8mm; margin-right: 1mm; }
.tag.obra { background: #dcefe3; color: #1d6b3d; } .tag.pres { background: #e2ebf7; color: #1f5a99; } .tag.dec { background: #ece4f6; color: #5b3a8c; }
.tag.pend { background: #fdecd9; color: #a05a10; } .tag.prop { background: #eef0f2; color: #4b525a; } .tag.ori { background: #fbe1dc; color: #a33222; } .tag.med { background: #dcefe3; color: #1d6b3d; }
.pri { font-weight: 700; text-transform: uppercase; font-size: 7pt; } .pri.alta { color: #b3261e; } .pri.media { color: #a05a10; } .pri.baja { color: #4b525a; }
.small { font-size: 7.8pt; color: #555; }
.warn { background: #fdf3f1; border-left: 1mm solid #c0392b; padding: 2mm 3mm; font-size: 8.6pt; }
ol.enc { padding-left: 5mm; } ol.enc li { margin-bottom: 1.4mm; }
.grid2, .grid3, .grid4 { display: grid; gap: 3mm; margin: 3mm 0; }
.grid2 { grid-template-columns: 1fr 1fr; } .grid3 { grid-template-columns: 1fr 1fr 1fr; } .grid4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
figure { margin: 0; break-inside: avoid; }
figure img { width: 100%; display: block; border-radius: .8mm; }
.grid3 figure img { height: 52mm; object-fit: cover; }
.grid4 figure img { height: 58mm; object-fit: cover; }
figcaption { font-size: 7.2pt; color: #555; margin-top: 1mm; line-height: 1.3; }
.rgrid figure img { height: auto; }
.rgrid { row-gap: 4mm; }
.evo { break-inside: avoid; } .evo .grid3 figure img { height: 44mm; }
.toc ol { list-style: none; padding: 0; font-size: 11pt; } .toc li { padding: 1.6mm 0; border-bottom: .2mm solid #e3e5ec; }
.toc .n { display: inline-block; width: 10mm; color: #1b2f8c; font-weight: 700; }
.tocpl { columns: 2; font-size: 9pt; padding-left: 0; list-style: none; } .tocpl li { padding: .8mm 0; }
.a3 { page: a3; width: 420mm; height: 297mm; position: relative; overflow: hidden; break-before: page; }
.a3.own img { width: 420mm; height: 297mm; display: block; }
.a3head { height: 16mm; display: flex; align-items: center; gap: 5mm; padding: 0 12mm; border-bottom: .4mm solid #1b2f8c; font-size: 11pt; }
.a3head img { height: 11mm; } .a3head .r { margin-left: auto; font-size: 8.5pt; color: #555; }
.a3body { height: 270mm; padding: 4mm 10mm; display: flex; align-items: center; justify-content: center; }
.a3body img { width: 100%; height: 100%; object-fit: contain; }
.a3foot { position: absolute; bottom: 4mm; left: 12mm; font-size: 8pt; color: #a33222; }
table.part td:last-child, table.part th:last-child { text-align: right; white-space: nowrap; }
table.mem td:first-child { font-weight: 600; width: 22%; }
'''

doc = f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Anteproyecto · Casa Vinallop · Lo Molí · Delta</title><style>{CSS}</style></head><body>{cover}{toc_html}{"".join(sections)}{"".join(plan_pages)}{render_sec}{refs}</body></html>'
open(f'{AP}/anteproyecto.html', 'w').write(doc)
# renders principales en A3 (a doble resolución si están en renders-a3)
R_A3 = ['v01-exterior', 'v02b-fachada-a', 'v02-fachada-delantera', 'v06-desde-comedor', 'v04b-porche-estar', 'cr-01-comedor', 'cr-02-cocina', 'cr-03-caracol', 'v07-salon-ventanal', 'cr-05-suite']
render_pages = []
for k, rid in enumerate(R_A3, 1):
    r = next(x for x in REND if x['id'] == rid)
    src = f'{REPO}/anteproyecto/renders-a3/{rid}.jpg'
    if not os.path.exists(src):
        src = f'{RD}/{rid}.jpg'
    render_pages.append(f'''<section class="a3"><div class="a3head"><img src="{LOGO}"/><div><b>R-{k:02d}</b> · {E(rtitle(r['titulo']))}</div><div class="r">Anteproyecto · Casa Vinallop · Lo Molí · Delta · {FECHA}</div></div><div class="a3body"><img src="file://{src}"/></div><div class="a3foot">Render del estudio 3D (variante «R11 · caracol»). Materiales, mobiliario y luz son propuestas de ambiente, no definiciones de proyecto.</div></section>''')
# juego de planos aparte, solo hojas A3 apaisadas
open(f'{AP}/planos.html', 'w').write(f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Planos y renders A3 · Casa Vinallop · Lo Molí · Delta</title><style>{CSS} .a3:first-child {{ break-before: auto; }}</style></head><body>{"".join(plan_pages)}{"".join(render_pages)}</body></html>')
print('ok', len(doc))
