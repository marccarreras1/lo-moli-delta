"""Planos propios del anteproyecto (estructura y desagües) en SVG A3 apaisado.
Coordenadas del modelo en metros: x = largo (0 = lateral de la sala de máquinas, 16,33 = algarrobo),
y = ancho (0 = frontal A, ventanal; 5,83 = frontal B, entrada). En el papel el frontal A queda arriba."""
import base64, json, sys

# uso: python3 planos.py <salida> <logo.png> <fecha dd/mm/aaaa>
AP = sys.argv[1]
LOGO = sys.argv[2]
FECHA = sys.argv[3]
LAY = json.load(open(f'{AP}/layout.json'))
OUT = json.load(open(f'{AP}/outdoor.json'))['outdoor']
logo64 = base64.b64encode(open(LOGO, 'rb').read()).decode()

L, W = 16.33, 5.83
INK, GREY, LIGHT, BLUE, RED, GREEN, OCHRE = '#1f2320', '#5f655f', '#b9bdb7', '#1f6fb2', '#c0392b', '#2e7d4f', '#a5671b'
FONT = "font-family=\"'Helvetica Neue', Arial, sans-serif\""


def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def n(v):
    return f'{v:.4f}'.rstrip('0').rstrip('.')


class Sheet:
    def __init__(self, code, title, subtitle, scale, x0, y0, legend):
        self.code, self.title, self.subtitle, self.scale = code, title, subtitle, scale
        self.x0, self.y0 = x0, y0  # esquina superior izquierda del dibujo en metros
        self.k = 1000 / scale  # mm de papel por metro
        self.g = []
        self.legend = legend

    # dibujo en metros
    def P(self, x, y):
        return (20 + (x - self.x0) * self.k, 18 + (y - self.y0) * self.k)

    def rect(self, x0, y0, x1, y1, fill='none', stroke=INK, sw=0.35, dash=None, op=1):
        a = self.P(min(x0, x1), min(y0, y1)); b = self.P(max(x0, x1), max(y0, y1))
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.g.append(f'<rect x="{n(a[0])}" y="{n(a[1])}" width="{n(b[0]-a[0])}" height="{n(b[1]-a[1])}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def line(self, pts, stroke=INK, sw=0.35, dash=None, cap='round'):
        p = ' '.join(f'{n(a)},{n(b)}' for a, b in (self.P(*q) for q in pts))
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.g.append(f'<polyline points="{p}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="{cap}" stroke-linejoin="round"{d}/>')

    def circle(self, x, y, r, fill='none', stroke=INK, sw=0.3, dash=None, rmm=None):
        c = self.P(x, y); rr = rmm if rmm is not None else r * self.k
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.g.append(f'<circle cx="{n(c[0])}" cy="{n(c[1])}" r="{n(rr)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def text(self, x, y, s, size=2.4, color=INK, anchor='start', weight='400', rot=0, italic=False, halo=True):
        c = self.P(x, y)
        tr = f' transform="rotate({rot} {n(c[0])} {n(c[1])})"' if rot else ''
        st = ' font-style="italic"' if italic else ''
        h = ' paint-order="stroke" stroke="#ffffff" stroke-width="0.9"' if halo else ''
        self.g.append(f'<text x="{n(c[0])}" y="{n(c[1])}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}" dominant-baseline="middle"{st}{h}{tr}>{esc(s)}</text>')

    def arrow(self, a, b, color=BLUE, sw=0.5, dash=None):
        self.line([a, b], color, sw, dash)
        pa, pb = self.P(*a), self.P(*b)
        dx, dy = pb[0] - pa[0], pb[1] - pa[1]
        ln = (dx * dx + dy * dy) ** 0.5 or 1
        ux, uy = dx / ln, dy / ln
        h, w = 2.4, 1.1
        pts = [(pb[0], pb[1]), (pb[0] - ux * h - uy * w, pb[1] - uy * h + ux * w), (pb[0] - ux * h + uy * w, pb[1] - uy * h - ux * w)]
        self.g.append('<polygon points="' + ' '.join(f'{n(p)},{n(q)}' for p, q in pts) + f'" fill="{color}"/>')

    def dim(self, a, b, off, label, color=GREY, size=2.2):
        """cota entre a y b (horizontal o vertical) desplazada off metros"""
        horiz = abs(a[1] - b[1]) < 1e-6
        if horiz:
            y = a[1] + off
            self.line([(a[0], a[1]), (a[0], y)], LIGHT, 0.15); self.line([(b[0], b[1]), (b[0], y)], LIGHT, 0.15)
            self.line([(a[0], y), (b[0], y)], color, 0.2)
            for x in (a[0], b[0]):
                c = self.P(x, y); self.g.append(f'<line x1="{n(c[0]-0.8)}" y1="{n(c[1]+0.8)}" x2="{n(c[0]+0.8)}" y2="{n(c[1]-0.8)}" stroke="{color}" stroke-width="0.3"/>')
            self.text((a[0] + b[0]) / 2, y - 0.9 / self.k * 2, label, size, color, 'middle')
        else:
            x = a[0] + off
            self.line([(a[0], a[1]), (x, a[1])], LIGHT, 0.15); self.line([(b[0], b[1]), (x, b[1])], LIGHT, 0.15)
            self.line([(x, a[1]), (x, b[1])], color, 0.2)
            for yy in (a[1], b[1]):
                c = self.P(x, yy); self.g.append(f'<line x1="{n(c[0]-0.8)}" y1="{n(c[1]+0.8)}" x2="{n(c[0]+0.8)}" y2="{n(c[1]-0.8)}" stroke="{color}" stroke-width="0.3"/>')
            self.text(x - 1.6 / self.k, (a[1] + b[1]) / 2, label, size, color, 'middle', rot=-90)

    def tag(self, x, y, s, color=BLUE, size=2.3):
        """etiqueta numerada en un círculo"""
        c = self.P(x, y)
        self.g.append(f'<circle cx="{n(c[0])}" cy="{n(c[1])}" r="2.1" fill="#ffffff" stroke="{color}" stroke-width="0.4"/>')
        self.g.append(f'<text x="{n(c[0])}" y="{n(c[1]+0.1)}" font-size="{size}" fill="{color}" text-anchor="middle" dominant-baseline="middle" font-weight="700">{esc(s)}</text>')

    def svg(self):
        W_, H_ = 420, 297
        out = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {W_} {H_}" width="{W_}mm" height="{H_}mm" {FONT}>',
               f'<rect width="{W_}" height="{H_}" fill="#ffffff"/>',
               f'<rect x="8" y="8" width="{W_-16}" height="{H_-16}" fill="none" stroke="{INK}" stroke-width="0.5"/>',
               '<clipPath id="area"><rect x="9" y="9" width="402" height="226"/></clipPath>',
               '<g clip-path="url(#area)">', *self.g, '</g>']
        # leyenda (abajo a la izquierda) y cajetín (abajo a la derecha)
        out.append(f'<line x1="8" y1="236" x2="{W_-8}" y2="236" stroke="{INK}" stroke-width="0.4"/>')
        ly = 241
        out.append(f'<text x="12" y="{ly}" font-size="2.6" font-weight="700" fill="{INK}">LEYENDA</text>')
        col, row = 0, 0
        for sym, label in self.legend:
            x = 12 + col * 92; y = ly + 6 + row * 5.6
            out.append(sym(x, y))
            out.append(f'<text x="{x+11}" y="{y}" font-size="2.3" fill="{INK}" dominant-baseline="middle">{esc(label)}</text>')
            row += 1
            if row == 8: row, col = 0, col + 1
        bx = 300
        out.append(f'<line x1="{bx}" y1="236" x2="{bx}" y2="{H_-8}" stroke="{INK}" stroke-width="0.4"/>')
        out.append(f'<image x="{bx+3}" y="239" width="26" height="18.6" xlink:href="data:image/png;base64,{logo64}"/>')
        out.append(f'<text x="{bx+33}" y="243" font-size="2.3" fill="{GREY}">ANTEPROYECTO · CASA VINALLOP · LO MOLÍ · DELTA</text>')
        out.append(f'<text x="{bx+33}" y="250" font-size="{4.2 if len(self.title) < 40 else 3.3}" font-weight="700" fill="{INK}">{esc(self.title)}</text>')
        out.append(f'<text x="{bx+33}" y="255.5" font-size="2.4" fill="{GREY}">{esc(self.subtitle)}</text>')
        out.append(f'<line x1="{bx}" y1="262" x2="{W_-8}" y2="262" stroke="{INK}" stroke-width="0.3"/>')
        out.append(f'<text x="{bx+3}" y="267" font-size="2.1" fill="{GREY}">ESCALA</text><text x="{bx+3}" y="273" font-size="3.4" font-weight="700" fill="{INK}">1:{self.scale} (A3)</text>')
        out.append(f'<text x="{bx+38}" y="267" font-size="2.1" fill="{GREY}">FECHA</text><text x="{bx+38}" y="273" font-size="3.4" font-weight="700" fill="{INK}">{FECHA}</text>')
        out.append(f'<text x="{bx+74}" y="267" font-size="2.1" fill="{GREY}">PLANO</text><text x="{bx+74}" y="274" font-size="6" font-weight="700" fill="{INK}">{esc(self.code)}</text>')
        # escala gráfica de 5 m
        sx = bx + 3; sy = 280; k = self.k
        for i in range(5):
            out.append(f'<rect x="{n(sx+i*k)}" y="{sy}" width="{n(k)}" height="1.3" fill="{INK if i % 2 == 0 else "#ffffff"}" stroke="{INK}" stroke-width="0.2"/>')
        out.append(f'<text x="{sx}" y="{sy+4}" font-size="1.9" fill="{GREY}">0</text><text x="{n(sx+5*k)}" y="{sy+4}" font-size="1.9" fill="{GREY}" text-anchor="middle">5 m</text>')
        out.append(f'<text x="{bx+3}" y="{H_-11}" font-size="1.85" fill="{RED}">Documento de trabajo para el arquitecto. No es proyecto de ejecución: medidas y soluciones a comprobar y calcular.</text>')
        out.append('</svg>')
        return '\n'.join(out)


# ---------- símbolos de leyenda ----------
def L_rect(fill, stroke=INK, dash=None, sw=0.3):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return lambda x, y: f'<rect x="{x}" y="{y-1.6}" width="8" height="3.2" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'


def L_line(color, sw=0.6, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return lambda x, y: f'<line x1="{x}" y1="{y}" x2="{x+8}" y2="{y}" stroke="{color}" stroke-width="{sw}"{d}/>'


def L_sq(fill, stroke):
    return lambda x, y: f'<rect x="{x+2.5}" y="{y-1.5}" width="3" height="3" fill="{fill}" stroke="{stroke}" stroke-width="0.35"/>'


def L_circ(fill, stroke, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    return lambda x, y: f'<circle cx="{x+4}" cy="{y}" r="1.5" fill="{fill}" stroke="{stroke}" stroke-width="0.4"{d}/>'


def L_T(color):
    return lambda x, y: f'<circle cx="{x+4}" cy="{y}" r="1.9" fill="#fff" stroke="{color}" stroke-width="0.4"/><text x="{x+4}" y="{y+0.1}" font-size="2.3" font-weight="700" fill="{color}" text-anchor="middle" dominant-baseline="middle">T</text>'


def L_arrow(color):
    return lambda x, y: f'<line x1="{x}" y1="{y}" x2="{x+6}" y2="{y}" stroke="{color}" stroke-width="0.5" stroke-dasharray="1.2 0.6"/><polygon points="{x+8},{y} {x+5.6},{y-1.1} {x+5.6},{y+1.1}" fill="{color}"/>'


# ---------- base: muros, huecos, sala de máquinas ----------
OPEN = {o['id']: o for o in LAY['openings']}
PB_GAPS_A = [(0.15 + OPEN['obertura-7m']['off'], 0.15 + OPEN['obertura-7m']['off'] + 7.0, 'Ventanal 7,00 m'),
             (0.15 + OPEN['cr-ventana-cocina']['off'], 0.15 + OPEN['cr-ventana-cocina']['off'] + 2.0, 'Puerta cocina 2,00')]
PB_GAPS_B = [(0.15 + OPEN['puerta-120']['off'], 0.15 + OPEN['puerta-120']['off'] + 0.9, 'Entrada 0,90'),
             (0.15 + OPEN['cr-ventana-bano']['off'], 0.15 + OPEN['cr-ventana-bano']['off'] + 0.7, 'Baño 0,70')]
CT_DOOR = (1.17 - 0.45, 1.17 + 0.45)


def walls(s, block_fill='#d9d6cf', hatch=True, finish=True, labels=True):
    """muros de bloque de 20 cm (cara exterior) + acabado interior de 10 cm"""
    def band_h(y0, y1, gaps):
        xs = [0.0] + [v for g in sorted(gaps) for v in g[:2]] + [L]
        for i in range(0, len(xs), 2):
            s.rect(xs[i], y0, xs[i + 1], y1, block_fill, INK, 0.3)
    band_h(0.0, 0.2, PB_GAPS_A)
    band_h(W - 0.2, W, PB_GAPS_B)
    s.rect(0, 0.2, 0.2, W - 0.2, block_fill, INK, 0.3)
    s.rect(L - 0.2, 0.2, L, W - 0.2, block_fill, INK, 0.3)
    if finish:
        s.rect(0.2, 0.2, L - 0.2, W - 0.2, 'none', LIGHT, 0.2, '0.8 0.6')
    # sala de máquinas (caseta), bloque de 20
    s.rect(-2.86, 0, -2.66, CT_DOOR[0], block_fill, INK, 0.3)
    s.rect(-2.86, CT_DOOR[1], -2.66, W, block_fill, INK, 0.3)
    s.rect(-2.66, 0, 0, 0.2, block_fill, INK, 0.3)
    s.rect(-2.66, W - 0.2, 0, W, block_fill, INK, 0.3)
    if labels:
        s.text(-1.43, 3.6, 'Sala de máquinas', 2.6, GREY, 'middle', '600')
        s.text(-1.43, 4.05, '2,66 × 5,43 por dentro del bloque', 1.9, GREY, 'middle')


def stair(s, color=LIGHT):
    st = LAY['stairs'][0]; x0, y0, x1, y1 = st['rect']
    s.circle((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, 'none', color, 0.25, '1 0.6')


def furn(s, ids, color=GREY):
    F = {f['id']: f for f in LAY['furn']}
    for i in ids:
        f = F[i]
        w, d = (f['w'], f['d']) if f['rot'] in (0, 180) else (f['d'], f['w'])
        s.rect(f['x'] - w / 2, f['y'] - d / 2, f['x'] + w / 2, f['y'] + d / 2, '#ffffff', color, 0.2)


def facade_labels(s, y_a=-0.55, y_b=W + 0.55):
    s.text(8.1, y_a, 'FRONTAL A · VENTANAL (porche)', 2.4, GREY, 'middle', '700')
    s.text(8.1, y_b, 'FRONTAL B · ENTRADA', 2.4, GREY, 'middle', '700')
    s.text(L + 0.6, W / 2, 'LATERAL DEL ALGARROBO', 2.2, GREY, 'middle', '700', rot=90)


# =============== E-01 · CIMENTACIÓN, MUROS Y PILARES ===============
def e01():
    lg = [(L_rect('#d9d6cf'), 'Muro de bloque de hormigón de 20 cm (en obra)'),
          (L_rect('none', OCHRE, '1.2 0.7', 0.4), 'Zapata corrida HA ≈30 × 40 cm (en obra, sin cálculo conocido)'),
          (L_sq('#1f2320', INK), 'Pilar en hueco de bloque: esquina (decidido)'),
          (L_sq('#1f6fb2', '#1f6fb2'), 'Espera de pilar vista en obra (foto, ±0,15 m)'),
          (L_sq('#ffffff', RED), 'Pilar HA recomendado en jamba (a calcular)'),
          (L_rect('none', RED, '1 0.6', 0.35), 'Zapata ensanchada recomendada (a calcular)'),
          (L_sq('#ffffff', GREEN), 'Pilar de porche 40 × 40 de obra (decidido)'),
          (L_rect('none', GREEN, '1 0.6', 0.35), 'Zapata aislada del porche (a definir)'),
          (L_line(GREY, 0.3, '1 0.6'), 'Cara interior del acabado (10 cm)'),
          (L_circ('none', GREY, '1 0.6'), 'Escalera de caracol Ø 2,00 (apoyo a definir)'),
          (L_line(RED, 0.5), 'Cota por confirmar en obra')]
    s = Sheet('E-01', 'Estructura · cimentación, muros y pilares', 'Planta baja · esquema para el cálculo del técnico', 75, -3.6, -4.0, lg)
    # zapata corrida centrada bajo el bloque
    zx = 0.1
    for (a, b) in [((-2.86 + zx - 0.2, -0.1), (L + 0.1, 0.3)), ((-2.86 + zx - 0.2, W - 0.3), (L + 0.1, W + 0.1))]:
        s.rect(a[0], a[1], b[0], b[1], 'none', OCHRE, 0.35, '1.2 0.7')
    s.rect(-0.1, -0.1, 0.3, W + 0.1, 'none', OCHRE, 0.35, '1.2 0.7')
    s.rect(L - 0.3, -0.1, L + 0.1, W + 0.1, 'none', OCHRE, 0.35, '1.2 0.7')
    s.rect(-2.96, -0.1, -2.56, W + 0.1, 'none', OCHRE, 0.35, '1.2 0.7')
    walls(s)
    stair(s, GREY)
    s.text(6.7, 4.53, 'apoyo central', 1.8, GREY, 'middle')
    # pilares de esquina
    for (x, y) in [(0.1, 0.1), (L - 0.1, 0.1), (0.1, W - 0.1), (L - 0.1, W - 0.1), (-2.76, 0.1), (-2.76, W - 0.1)]:
        s.rect(x - 0.075, y - 0.065, x + 0.075, y + 0.065, INK, INK, 0.2)
    # esperas vistas en obra (frontal B)
    for (x, lab) in [(10.9, '≈5,4 de la esquina'), (13.75, '≈2,6 de la esquina')]:
        s.rect(x - 0.075, W - 0.165, x + 0.075, W - 0.035, BLUE, BLUE, 0.2)
        s.text(x, W + 0.42, 'Espera vista', 2.0, BLUE, 'middle', '700')
        s.text(x, W + 0.75, lab + ' del algarrobo (foto, ±0,15)', 1.8, BLUE, 'middle')
    # jambas del ventanal: pilares recomendados y zapata ensanchada
    v0, v1 = PB_GAPS_A[0][0], PB_GAPS_A[0][1]
    for x, side in [(v0, -1), (v1, 1)]:
        cx = x + side * 0.15
        s.rect(cx - 0.15, 0.0, cx + 0.15, 0.3, '#ffffff', RED, 0.45)
        s.rect(cx - 0.5, -0.3, cx + 0.5, 0.5, 'none', RED, 0.35, '1 0.6')
        s.text(cx, 0.85, 'Pilar HA en jamba', 2.0, RED, 'middle', '700')
        s.text(cx, 1.17, '≈16 t por jamba (orientativo)', 1.8, RED, 'middle')
    s.text((v0 + v1) / 2, 0.62, 'Hueco del ventanal 7,00 m · zuncho 40 × 70 encima (ver E-02)', 2.1, RED, 'middle', '700')
    # pilares del porche
    por = OUT['porches'][0]
    for (x, y) in por['posts']:
        s.rect(x - 0.2, y - 0.2, x + 0.2, y + 0.2, '#ffffff', GREEN, 0.4)
        s.rect(x - 0.4, y - 0.4, x + 0.4, y + 0.4, 'none', GREEN, 0.3, '1 0.6')
    s.text(8.2, -3.75, 'Porche: 6 pilares de obra encalados 40 × 40 a 3,00 m del frontal A; viga de madera en el frente', 2.1, GREEN, 'middle')
    for i in range(len(por['posts']) - 1):
        a, b = por['posts'][i], por['posts'][i + 1]
        s.dim((a[0], -3.2), (b[0], -3.2), -0.0, f"{b[0]-a[0]:.2f}".replace('.', ','), GREEN, 1.9)
    # cotas generales
    s.dim((0, W), (L, W), 1.15, '16,33 m (modelo) · 16,20 interior medido en obra el 28/12', RED, 2.2)
    s.dim((-2.86, W), (0, W), 1.15, '2,86', GREY)
    s.dim((L, 0), (L, W), 1.25, '5,83', GREY)
    s.dim((0, 0.2), (0, W - 0.2), -3.25, '5,43 entre bloques', GREY, 1.9)
    s.dim((0.2, -0.2), (v0, -0.2), -0.5, f'{v0-0.2:.2f}'.replace('.', ','), GREY, 1.9)
    s.dim((v0, -0.2), (v1, -0.2), -0.5, '7,00', GREY, 1.9)
    s.dim((v1, -0.2), (L - 0.2, -0.2), -0.5, f'{L-0.2-v1:.2f}'.replace('.', ','), GREY, 1.9)
    facade_labels(s, -1.05, W + 1.65)
    # notas
    notas = ['Muros de bloque de hormigón de 20 cm con mortero M7,5, en obra.',
             'Pilares rellenos de mortero con hierro dentro de los huecos del bloque cada 5 bloques (≈2 m) y en las esquinas, según la propiedad.',
             'Las esperas vistas en obra están a ≈2,85 m entre sí: confirmar con el constructor el criterio real y dibujar todos los pilares.',
             'Predimensionado orientativo de la propiedad (sin revisar por un técnico): las jambas del ventanal necesitan pilar de HA y zapata ensanchada.']
    for i, t in enumerate(notas):
        s.text(-3.4, 8.0 + i * 0.42, f'{i+1}. {t}', 1.95, INK)
    return s


# =============== E-02 · FORJADOS Y CUBIERTA ===============
def e02():
    lg = [(L_rect('#d9d6cf'), 'Muro de bloque de 20 cm'),
          (L_line(RED, 1.4), 'Zuncho del ventanal 40 × 70, triple armado (presupuestado)'),
          (L_line(OCHRE, 0.9), 'Zuncho perimetral de coronación HA (presupuestado)'),
          (L_rect('#e9dcc4', OCHRE, None, 0.25), 'Forjado de la planta alta: vigas de madera y tablero'),
          (L_rect('#ffffff', GREY, '1 0.6', 0.3), 'Hueco de doble altura y escalera (sin forjado)'),
          (L_rect('#dfe6ee', BLUE, None, 0.25), 'Pasarela metálica (a definir)'),
          (L_rect('#eeeeee', GREY, None, 0.25), 'Sala de máquinas: viguetas pretensadas y bovedilla plana (en obra)')]
    s = Sheet('E-02', 'Estructura · forjados y cubierta', 'Esquema de direcciones y elementos a calcular', 75, -3.6, -2.2, lg)
    # forjado planta alta
    for sl in LAY['slabs']:
        xs = [p[0] for p in sl['poly']]; ys = [p[1] for p in sl['poly']]
        if sl['id'] == 'pasarela-metalica':
            s.rect(min(xs), min(ys), max(xs), max(ys), '#dfe6ee', BLUE, 0.25)
        else:
            s.rect(min(xs), min(ys), max(xs), max(ys), '#e9dcc4', OCHRE, 0.25)
            # viguetas de madera cada 0,60 (dirección transversal, luz ≈5,4 m)
            x = min(xs) + 0.3
            while x < max(xs) - 0.1:
                s.line([(x, min(ys)), (x, max(ys))], '#c9a978', 0.18)
                x += 0.6
    s.rect(5.7, 0.3, 7.7, 4.53, '#ffffff', GREY, 0.3, '1 0.6')
    s.text(6.7, 1.6, 'Hueco de', 2.0, GREY, 'middle'); s.text(6.7, 1.95, 'doble altura', 2.0, GREY, 'middle')
    stair(s, GREY)
    s.rect(-2.66, 0.2, -0.2 + 0.2, W - 0.2, '#eeeeee', GREY, 0.25)
    walls(s, labels=False)
    s.text(-1.33, 2.6, 'Sala de máquinas', 2.4, GREY, 'middle', '600')
    s.text(-1.33, 3.0, 'viguetas pretensadas', 1.9, GREY, 'middle'); s.text(-1.33, 3.3, 'y bovedilla plana', 1.9, GREY, 'middle')
    s.text(-1.33, 3.6, '(en obra) · terraza encima', 1.9, GREY, 'middle')
    # cinturón de coronación
    s.line([(0.1, 0.1), (L - 0.1, 0.1), (L - 0.1, W - 0.1), (0.1, W - 0.1), (0.1, 0.1)], OCHRE, 0.9)
    # zuncho del ventanal
    v0, v1 = PB_GAPS_A[0][0], PB_GAPS_A[0][1]
    s.line([(v0 - 0.3, 0.1), (v1 + 0.3, 0.1)], RED, 1.6, cap='butt')
    s.text((v0 + v1) / 2, -0.45, 'Zuncho 40 × 70 sobre el ventanal de 7,00 m (luz libre 7,00; apoyos ≥0,30 a calcular)', 2.2, RED, 'middle', '700')
    s.text((v0 + v1) / 2, -0.85, 'Orientativo: M ≈400 kN·m (ELU), As ≈15,6 cm² inferior; flecha a largo plazo 2–3 cm frente a ≈1,5 cm que admite el vidrio', 1.9, RED, 'middle')
    # vigas de cubierta (planta de techo, esquema) en el tramo sin forjado de madera
    s.text(8.0, W + 0.55, 'Cubierta plana a 6,00 m: vigas de hormigón transversales (luz ≈5,43 m entre bloques) con revoltón cerámico terracota visto; intereje según ficha de la vigueta', 2.0, INK, 'middle')
    s.text(8.0, W + 0.95, 'Forjado de la planta alta (+2,80): vigas de madera C24 ≈10 × 28–30 cada 0,60 (orientativo), luz ≈5,23–5,43 m, apoyadas en los muros largos', 2.0, OCHRE, 'middle')
    s.text(3.0, 2.6, 'Suite', 2.6, INK, 'middle', '600')
    for x, t in [(9.25, 'Dorm. 2'), (12.25, 'Dorm. 3'), (14.9, 'Baño')]:
        s.text(x, 2.4, t, 2.4, INK, 'middle', '600')
    s.text(11.9, 5.03, 'Pasillo', 2.2, INK, 'middle', '600')
    s.text(6.7, 5.03, 'Pasarela', 1.9, BLUE, 'middle', '600')
    # flechas de dirección de carga
    for x in (1.5, 9.25):
        s.arrow((x, 3.0), (x, 0.55), OCHRE, 0.35); s.arrow((x, 3.0), (x, 5.25), OCHRE, 0.35)
    s.text(1.75, 3.0, 'vigas de madera', 1.9, OCHRE)
    for w in LAY['walls']:
        if w['lv'] == 'altell' and w['kind'] == 'tabique':
            s.line([tuple(w['a']), tuple(w['b'])], INK, 0.5)
    notas = ['Confirmar que la cubierta de la casa se hace con revoltón terracota visto y no con bovedilla plana como en la sala de máquinas.',
             'Aislamiento de cubierta no presupuestado: se recomienda XPS 6–8 cm en cubierta invertida.',
             'Anclaje de las vigas de madera al muro, apoyo de la pasarela metálica y del mástil de la escalera de caracol: a definir por el técnico.',
             'Predimensionados orientativos de la propiedad, sin revisar por un técnico: no sirven para construir.']
    for i, t in enumerate(notas):
        s.text(-3.4, 7.25 + i * 0.42, f'{i+1}. {t}', 1.95, INK)
    return s


# =============== S-01 · SANEAMIENTO INTERIOR ===============
def trace_by_id():
    return {t['id']: t for t in LAY['traces']}


def s01():
    lg = [(L_line(BLUE, 0.8), 'Tubo enterrado visto en obra (fotos y medidas 28/12)'),
          (L_line(BLUE, 0.8, '1.6 0.9'), 'Desagüe previsto (sin hacer, a replantear)'),
          (L_T(BLUE), 'Unión en T (injerto o te)'),
          (L_arrow(BLUE), 'Salida del tubo por el muro'),
          (L_circ('#ffffff', BLUE), 'Boca de desagüe / bajante'),
          (L_circ('#ffffff', RED), 'Punto medido en obra'),
          (L_rect('#ffffff', GREY, None, 0.25), 'Aparato sanitario (planta baja)'),
          (L_rect('#ffffff', GREY, '0.8 0.5', 0.25), 'Aparato de la planta alta (baja por la bajante)'),
          (L_line(RED, 0.3), 'Cota medida en obra'),
          (L_line(GREY, 0.3), 'Cota estimada (≈)')]
    s = Sheet('S-01', 'Desagües · saneamiento interior (fecales y grises)', 'Planta baja · red enterrada vista en obra y desagües previstos', 75, -3.6, -2.4, lg)
    walls(s)
    stair(s)
    furn(s, ['cr-inodoro', 'cr-lavabo', 'cr-ducha', 'cr-isla', 'cr-cocina-lateral', 'cr-cocina-frente', 'cr-vinoteca'])
    # aparatos de la planta alta en discontinuo
    F = {f['id']: f for f in LAY['furn']}
    for i in ['cr-banera', 'cr-lavabo-alto', 'cr-inodoro-alto']:
        f = F[i]; w, d = (f['w'], f['d']) if f['rot'] in (0, 180) else (f['d'], f['w'])
        s.rect(f['x'] - w / 2, f['y'] - d / 2, f['x'] + w / 2, f['y'] + d / 2, 'none', GREY, 0.2, '0.8 0.5')
    s.text(14.9, 0.62, 'Baño de la planta alta (encima):', 1.9, GREY, 'middle', italic=True)
    s.text(14.9, 0.95, 'inodoro, lavabo y bañera → bajante', 1.9, GREY, 'middle', italic=True)
    T = trace_by_id()
    # tubos vistos en obra
    for tid in ['obra-tubo-saneamiento', 'obra-extractor-isla', 'obra-desague-isla']:
        t = T[tid]; s.line([tuple(p) for p in t['points']], BLUE, 0.9)
    s.line([(15.7, 1.76), (16.6, 1.76)], '#d0453a', 0.9)
    s.arrow((15.9, 1.76), (16.85, 1.76), '#d0453a', 0.5, '1.6 0.9')
    # previstos
    for tid in ['prev-desague-wc', 'prev-desague-lavabo', 'prev-desague-ducha']:
        t = T[tid]; s.line([tuple(p) for p in t['points']], BLUE, 0.9, '1.6 0.9')
    # bocas
    for (x, y, r) in [(16.07, 2.7, 0.055), (4.59, 3.17, 0.07), (4.7, 2.8, 0.04), (0.5, 3.99, 0.055), (0.42, 2.85, 0.03)]:
        s.circle(x, y, r, '#ffffff', BLUE, 0.4)
    # T
    for (x, y) in [(15.85, 2.7), (4.7, 2.12), (0.5, 2.85), (0.5, 2.1)]:
        s.tag(x, y, 'T')
    # salidas
    s.arrow((0.8, 2.1), (-0.25, 2.1), BLUE, 0.5, '1.6 0.9')
    s.arrow((0.9, 4.7), (-0.25, 5.1), BLUE, 0.5, '1.6 0.9')
    # fosa / aljibe en la sala de máquinas
    s.circle(-1.54, 1.17, 0.055, '#ffffff', RED, 0.45)
    s.text(-1.54, 1.5, 'Desagüe de la fosa (medido: 1,12 de la puerta)', 1.8, RED, 'middle')
    s.rect(-0.85, 0.55, -0.25, 1.15, 'none', GREY, 0.3, '1 0.6')
    s.text(-0.55, 0.38, 'Registro aljibe (propuesto)', 1.7, GREY, 'middle')
    # rótulos numerados
    rot = [(10.5, 2.15, '1'), (15.3, 2.95, '2'), (16.0, 1.45, '3'), (2.9, 3.75, '4'), (4.95, 2.45, '5'), (0.95, 3.55, '6'), (0.95, 2.6, '7'), (1.6, 5.25, '8'), (-0.6, 2.4, '9'), (-0.6, 4.8, '10')]
    for x, y, k in rot:
        s.tag(x, y, k)
    # cotas medidas
    s.dim((16.13, 0.2), (16.13, 2.645), -0.55, '2,44', RED, 1.9)
    s.dim((16.13, 2.755), (16.13, 5.63), -0.55, '2,88', RED, 1.9)
    s.dim((16.13, 0.2), (16.13, 1.76), 0.45, '1,56', RED, 1.9)
    s.dim((0.2, 3.17), (4.53, 3.17), 0, '4,33', RED, 1.9)
    s.dim((4.59, 3.23), (4.59, 5.63), 0.35, '2,40', RED, 1.9)
    facade_labels(s, -0.75, W + 0.75)
    # tabla de puntos
    rows = [('1', 'Saneamiento general', '≈Ø 110', 'De la bajante (2) a la sala de máquinas, por zanja; sale por su muro (9)', 'Visto (dron y fotos) ±0,30'),
            ('2', 'Bajante de la planta alta', '≈Ø 110', '2,44 del frontal A · 2,88 del frontal B (cara de bloque)', 'Medido 28/12'),
            ('3', 'Corrugados de luz y riego', 'sin leer', '1,56 del frontal A; salen al algarrobo', 'Medido 28/12'),
            ('4', 'Extractor de la isla (aire)', '≈Ø 125', '4,33 de la sala de máquinas · 2,40 del frontal B; va a la esquina (10)', 'Medido 28/12'),
            ('5', 'Desagüe de la isla', 'Ø 40', 'PVC-U DN 40 (leído); T con el saneamiento', 'Fotos ±0,20'),
            ('6', 'Desagüe del inodoro', 'Ø 110', 'Pegado a la pared de la sala de máquinas hasta el saneamiento', 'Previsto'),
            ('7', 'Desagüe del lavabo', 'Ø 40', 'T con el del inodoro', 'Previsto'),
            ('8', 'Ducha de lado a lado', 'a definir', 'Sumidero lineal junto al frontal B; une con el del inodoro', 'Previsto'),
            ('9', 'Salida del saneamiento', '—', 'Por el muro de la sala de máquinas; destino (fosa nueva) sin definir', 'Fotos'),
            ('10', 'Salida del extractor', '—', 'Esquina del frontal B con la sala de máquinas', 'Estimado ±0,30')]
    y0 = 7.05
    s.text(-3.4, y0, 'Nº', 1.9, INK, weight='700'); s.text(-2.9, y0, 'Elemento', 1.9, INK, weight='700'); s.text(1.0, y0, 'Ø', 1.9, INK, weight='700')
    s.text(2.3, y0, 'Posición', 1.9, INK, weight='700'); s.text(12.3, y0, 'Dato', 1.9, INK, weight='700')
    for i, r in enumerate(rows):
        y = y0 + 0.33 * (i + 1)
        s.text(-3.4, y, r[0], 1.85, BLUE, weight='700'); s.text(-2.9, y, r[1], 1.85); s.text(1.0, y, r[2], 1.85); s.text(2.3, y, r[3], 1.85); s.text(12.3, y, r[4], 1.85, GREY)
    s.text(15.0, 7.05, 'Pendiente mínima 2 %. Hay otra T en la zanja (foto obra-180) sin situar.', 1.85, RED)
    return s


# =============== S-02 · PLUVIALES, EXTERIOR Y DEPÓSITOS ===============
def s02():
    lg = [(L_line(BLUE, 0.6, '1.4 0.8'), 'Tubo enterrado de pluviales (propuesto)'),
          (L_line('#2a9d8f', 0.9), 'Canaleta lineal de la solera (propuesta)'),
          (L_rect('#e8f1f8', BLUE, None, 0.3), 'Depósito de agua potable 12.000 l (presupuestado)'),
          (L_rect('#ffffff', GREY, '1 0.6', 0.3), 'Registro del aljibe de pluviales (fosa antigua)'),
          (L_circ('#ffffff', BLUE), 'Bajante / punto de pluviales'),
          (L_circ('#ffffff', RED), 'Visto en obra (tubo o tapón)'),
          (L_rect('#f1ede4', LIGHT, None, 0.2), 'Solera exterior en L (6 m frente al ventanal; 4 m lateral)'),
          (L_rect('none', GREEN, None, 0.3), 'Porche (pilares 40 × 40)')]
    s = Sheet('S-02', 'Desagües · pluviales, exterior y depósitos', 'Planta de la parcela inmediata · esquema', 100, -8.6, -7.6, lg)
    pv = OUT['pavements']
    for p in pv:
        if p['id'].startswith('solera'):
            x0, y0, x1, y1 = p['rect']; s.rect(x0, y0, x1, y1, '#f1ede4', LIGHT, 0.2)
    por = OUT['porches'][0]; x0, y0, x1, y1 = por['rect']
    s.rect(x0, y0, x1, y1, 'none', GREEN, 0.3)
    for (x, y) in por['posts']:
        s.rect(x - 0.2, y - 0.2, x + 0.2, y + 0.2, '#ffffff', GREEN, 0.3)
    walls(s, finish=False, labels=False)
    s.text(8.1, 2.9, 'CASA · cubierta plana a 6,00 m', 2.6, INK, 'middle', '700')
    s.text(-1.43, 2.9, 'Sala de', 2.0, GREY, 'middle'); s.text(-1.43, 3.35, 'máquinas', 2.0, GREY, 'middle')
    for d in OUT['drains']:
        s.line([tuple(d['a']), tuple(d['b'])], '#2a9d8f', 0.9)
    s.text(9.0, -6.35, 'Canaleta lineal en el borde de la solera, pendiente 1,5–2 % desde la fachada (propuesta)', 2.0, '#2a9d8f', 'middle')
    # cadena de lluvia y tubo al aljibe
    rc = OUT['rainChains'][0]
    cx = rc['at']; s.circle(cx, W + 0.15, 0.12, '#ffffff', BLUE, 0.4)
    s.text(cx, W + 0.75, 'Cadena de lluvia de tejas (terraza de la sala de máquinas)', 1.9, BLUE, 'middle')
    s.line([(cx, W + 0.15), (cx, 4.9), (-0.55, 0.85)], BLUE, 0.6, '1.4 0.8')
    s.rect(-0.85, 0.55, -0.25, 1.15, '#ffffff', GREY, 0.3, '1 0.6')
    s.text(-0.55, 0.25, 'Registro aljibe', 1.8, GREY, 'middle')
    # depósito
    tk = OUT['tanks'][0]; c = tk['c']
    s.rect(c[0] - tk['diameter'] / 2, c[1] - tk['length'] / 2, c[0] + tk['diameter'] / 2, c[1] + tk['length'] / 2, '#e8f1f8', BLUE, 0.3)
    s.text(c[0], c[1] - 0.2, 'Depósito agua', 1.9, BLUE, 'middle', '700'); s.text(c[0], c[1] + 0.2, 'potable 12.000 l', 1.9, BLUE, 'middle', '700')
    s.text(c[0], c[1] + 0.6, 'Ø 2,45 × 2,94 m', 1.8, BLUE, 'middle')
    s.text(c[0], c[1] + 2.0, 'Ubicación propuesta, a ≈2,3 m', 1.7, GREY, 'middle'); s.text(c[0], c[1] + 2.35, 'de la cimentación', 1.7, GREY, 'middle')
    # bajantes de cubierta: posición a definir
    for (x, y) in [(3.0, 0.35), (13.0, 0.35), (-2.5, 2.9)]:
        s.circle(x, y, 0.12, '#ffffff', BLUE, 0.35, '0.6 0.4')
    s.text(8.1, 0.95, '3 bajantes de pluviales presupuestadas (2 en la cubierta y 1 en la terraza): posición a definir; llevarlas al aljibe y no al campo', 1.9, BLUE, 'middle')
    # vistos en obra en la solera del porche
    s.circle(14.44, -0.58, 0.12, '#ffffff', RED, 0.45)
    s.text(14.44, -1.05, 'Tubo vertical en la solera (dron, ≈)', 1.8, RED, 'middle')
    s.circle(15.37, -0.2, 0.08, RED, RED, 0.3)
    s.text(15.6, 0.1, 'tapón rojo', 1.7, RED)
    s.text(8.1, W + 2.0, 'FRONTAL B · ENTRADA · solera de ≈2 m y jardín seco con paseos de losas', 2.2, GREY, 'middle', '700')
    s.text(8.1, -6.9, 'FRONTAL A · solera de 6 m con porche', 2.2, GREY, 'middle', '700')
    s.text(18.3, -3.2, 'Solera lateral', 1.9, GREY, 'middle'); s.text(18.3, -2.85, 'bajo el algarrobo', 1.9, GREY, 'middle')
    s.circle(19.47, 1.52, 1.5, 'none', GREEN, 0.3, '1 0.6'); s.text(19.47, 1.52, 'zona permeable', 1.7, GREEN, 'middle')
    notas = ['Fosa séptica nueva (presupuesto PEB26-0001, líneas 1–2): ubicación sin definir; la fosa antigua pasa a aljibe de pluviales (no potable).',
             'Antes de reutilizar la fosa: vaciado por gestor autorizado, limpieza, desinfección, prueba de estanqueidad, rebosadero y losa calculada encima.']
    for i, t in enumerate(notas):
        s.text(-8.8, 8.3 + i * 0.6, f'{i+1}. {t}', 1.95, INK)
    return s


for fn, name in [(e01, 'E-01'), (e02, 'E-02'), (s01, 'S-01'), (s02, 'S-02')]:
    open(f'{AP}/{name}.svg', 'w').write(fn().svg())
    print('ok', name)
