"""Maqueta estructural en axonometría (SVG): muros transparentes y pilares, zunchos y forjados marcados.
x = largo (0 = sala de máquinas), y = ancho (0 = frontal A), z = altura sobre el terreno."""
import json, math, sys

AP = sys.argv[1]
LAY = json.load(open(f'{AP}/layout.json'))
OUT = json.load(open(f'{AP}/outdoor.json'))['outdoor']
L, W, Z0, ZT = 16.33, 5.83, 0.36, 6.0
OP = [o for o in LAY['openings'] if o['wall'] in ('muro-A', 'muro-B', 'muro-izquierdo', 'muro-derecho')]


def view(theta_deg, phi_deg, S, ox, oy):
    th, ph = math.radians(theta_deg), math.radians(phi_deg)
    def P(x, y, z):
        u = x * math.cos(th) - y * math.sin(th)
        d = x * math.sin(th) + y * math.cos(th)
        v = z * math.cos(ph) + d * math.sin(ph)
        return (ox - u * S, oy - v * S), d * math.cos(ph) - z * math.sin(ph)
    return P


def poly(P, pts):
    return ' '.join(f'{P(*p)[0][0]:.2f},{P(*p)[0][1]:.2f}' for p in pts)


def box(P, x0, y0, z0, x1, y1, z1, fill, stroke, op, sw=0.6):
    """caras de una caja, ordenadas de lejos a cerca"""
    faces = [
        [(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)],
        [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)],
        [(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)],
        [(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)],
        [(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)],
    ]
    out = []
    for f in faces:
        dep = sum(P(*p)[1] for p in f) / 4
        shade = fill
        out.append((dep, f'<polygon points="{poly(P, f)}" fill="{shade}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'))
    return out


def wall_face(P, axis, at, a0, a1, z0, z1, holes, fill, op):
    """cara plana de muro con huecos (evenodd)"""
    def pt(s, z):
        return (s, at, z) if axis == 'y' else (at, s, z)
    outer = [pt(a0, z0), pt(a1, z0), pt(a1, z1), pt(a0, z1)]
    d = 'M' + ' L'.join(f'{P(*p)[0][0]:.2f},{P(*p)[0][1]:.2f}' for p in outer) + ' Z'
    for (s0, s1, h0, h1) in holes:
        hp = [pt(s0, h0), pt(s1, h0), pt(s1, h1), pt(s0, h1)]
        d += ' M' + ' L'.join(f'{P(*p)[0][0]:.2f},{P(*p)[0][1]:.2f}' for p in hp) + ' Z'
    dep = sum(P(*p)[1] for p in outer) / 4
    return (dep, f'<path d="{d}" fill="{fill}" fill-opacity="{op}" fill-rule="evenodd" stroke="#6b6f69" stroke-width="0.7"/>')


def holes_for(wall):
    hs = []
    for o in OP:
        if o['wall'] != wall:
            continue
        s0 = 0.15 + o['off']; s1 = s0 + o['w']
        hs.append((s0, s1, Z0 + o['sill'], Z0 + o['sill'] + o['h']))
    return hs


def scene(theta, phi, S, ox, oy, labels):
    P = view(theta, phi, S, ox, oy)
    items = []
    wf, wo = '#e9e6df', 0.38
    # muros de la casa (caras exterior e interior de cada muro largo y corto)
    for at in (0.0, 0.2):
        items.append(wall_face(P, 'y', at, 0, L, 0, ZT, holes_for('muro-A'), wf, wo))
    for at in (W - 0.2, W):
        items.append(wall_face(P, 'y', at, 0, L, 0, ZT, holes_for('muro-B'), wf, wo))
    for at in (0.0, 0.2):
        items.append(wall_face(P, 'x', at, 0, W, 0, ZT, holes_for('muro-izquierdo'), wf, wo))
    for at in (L - 0.2, L):
        items.append(wall_face(P, 'x', at, 0, W, 0, ZT, [], wf, wo))
    # sala de máquinas
    for at in (0.0, 0.2):
        items.append(wall_face(P, 'y', at, -2.86, 0, 0, 3.11, [], wf, wo))
    for at in (W - 0.2, W):
        items.append(wall_face(P, 'y', at, -2.86, 0, 0, 3.11, [], wf, wo))
    for at in (-2.86, -2.66):
        items.append(wall_face(P, 'x', at, 0, W, 0, 3.11, [(0.72, 1.62, Z0 + 0.04, Z0 + 0.04 + 2.1)], wf, wo))
    items += box(P, -2.86, 0, 3.06, 0, W, 3.11, '#cfcac0', '#8f8b83', 0.55, 0.4)
    # zapata corrida
    zc = '#c9a36a'
    for (x0, y0, x1, y1) in [(-2.96, -0.1, L + 0.1, 0.3), (-2.96, W - 0.3, L + 0.1, W + 0.1), (-0.1, 0.3, 0.3, W - 0.3), (L - 0.3, 0.3, L + 0.1, W - 0.3), (-2.96, 0.3, -2.56, W - 0.3)]:
        items += box(P, x0, y0, -0.4, x1, y1, 0, zc, '#8a6a37', 0.85, 0.4)
    # forjado de la planta alta (madera) y pasarela
    for sl in LAY['slabs']:
        xs = [p[0] for p in sl['poly']]; ys = [p[1] for p in sl['poly']]
        col = '#9fb8cf' if sl['id'] == 'pasarela-metalica' else '#d9b77c'
        items += box(P, min(xs), min(ys), Z0 + 2.80 - 0.30, max(xs), max(ys), Z0 + 2.80, col, '#8a6a37', 0.45, 0.35)
    # cinturón de coronación
    oc = '#c27a2c'
    for (x0, y0, x1, y1) in [(0, 0, L, 0.2), (0, W - 0.2, L, W), (0, 0.2, 0.2, W - 0.2), (L - 0.2, 0.2, L, W - 0.2)]:
        items += box(P, x0, y0, ZT - 0.3, x1, y1, ZT, oc, '#8a4f12', 0.9, 0.4)
    # zuncho del ventanal
    v = next(o for o in OP if o['id'] == 'obertura-7m'); v0 = 0.15 + v['off']; v1 = v0 + v['w']
    items += box(P, v0 - 0.3, -0.1, Z0 + 2.5, v1 + 0.3, 0.3, Z0 + 2.5 + 0.7, '#d23b2a', '#7d1a10', 0.95, 0.5)
    # pilares de esquina (negro), esperas vistas (azul), jambas recomendadas (rojo)
    for (x, y) in [(0.1, 0.1), (L - 0.1, 0.1), (0.1, W - 0.1), (L - 0.1, W - 0.1), (-2.76, 0.1), (-2.76, W - 0.1)]:
        zt = 3.11 if x < 0 else ZT
        items += box(P, x - 0.08, y - 0.07, 0, x + 0.08, y + 0.07, zt, '#1f2320', '#000', 1, 0.3)
    for x in (10.9, 13.75):
        items += box(P, x - 0.08, W - 0.17, 0, x + 0.08, W - 0.03, ZT, '#1f6fb2', '#0d3e66', 1, 0.3)
    for x in (v0 - 0.15, v1 + 0.15):
        items += box(P, x - 0.15, 0.0, 0, x + 0.15, 0.2, Z0 + 2.5, '#ffffff', '#d23b2a', 1, 0.9)
        items += box(P, x - 0.15, 0.0, 0, x + 0.15, 0.2, Z0 + 2.5, '#d23b2a', '#d23b2a', 0.35, 0.1)
    # porche
    por = OUT['porches'][0]
    for (x, y) in por['posts']:
        items += box(P, x - 0.2, y - 0.2, 0, x + 0.2, y + 0.2, por['hFront'], '#f4f1ea', '#2e7d4f', 1, 0.6)
    items += box(P, 0.2, -3.12, por['hFront'], 16.2, -2.88, por['hFront'] + 0.22, '#a77a4a', '#5e3f1f', 0.95, 0.4)
    # escalera de caracol (mástil)
    st = LAY['stairs'][0]['rect']; cx, cy = (st[0] + st[2]) / 2, (st[1] + st[3]) / 2
    items += box(P, cx - 0.06, cy - 0.06, Z0, cx + 0.06, cy + 0.06, Z0 + 2.8, '#6b6f69', '#333', 1, 0.3)
    items.sort(key=lambda t: -t[0])
    svg = [t[1] for t in items]
    # rótulos con línea guía
    for (x, y, z, dx, dy, txt, col) in labels(v0, v1):
        dx = -dx  # vista sin espejo: los rótulos se reflejan con el dibujo
        (px, py), _ = P(x, y, z)
        tx, ty = px + dx, py + dy
        anchor = 'start' if dx >= 0 else 'end'
        svg.append(f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{tx:.1f}" y2="{ty:.1f}" stroke="{col}" stroke-width="0.8"/>')
        svg.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.2" fill="{col}"/>')
        for i, line in enumerate(txt.split('\n')):
            svg.append(f'<text x="{tx + (3 if dx >= 0 else -3):.1f}" y="{ty + 4 + i * 13:.1f}" font-size="11.5" fill="{col}" text-anchor="{anchor}" font-weight="{700 if i == 0 else 400}" paint-order="stroke" stroke="#fff" stroke-width="3">{line}</text>')
    return svg


def write(name, theta, phi, S, ox, oy, labels, title):
    body = scene(theta, phi, S, ox, oy, labels)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 820" width="1400" height="820" font-family="Helvetica Neue, Arial, sans-serif">'
           f'<rect width="1400" height="820" fill="#ffffff"/>' + ''.join(body) +
           f'<text x="24" y="34" font-size="17" font-weight="700" fill="#1f2320">{title}</text>'
           f'<text x="24" y="54" font-size="12" fill="#5f655f">Maqueta estructural esquemática (muros transparentes). Posiciones y secciones orientativas: no sirve para construir.</text></svg>')
    open(f'{AP}/{name}.svg', 'w').write(svg)


def lab_A(v0, v1):
    return [
        ((v0 + v1) / 2, 0.1, Z0 + 2.85, 0, -150, 'Zuncho del ventanal 40 × 70\ntriple armado (presupuestado) · a calcular', '#c0392b'),
        (v0 - 0.15, 0.1, 1.2, -60, 135, 'Pilar HA en jamba (recomendado)\n≈16 t por jamba, orientativo', '#c0392b'),
        (v1 + 0.15, 0.1, 1.2, 110, 70, 'Pilar HA en jamba (recomendado)\nzapata ensanchada debajo', '#c0392b'),
        (L - 0.1, 0.1, 4.5, 120, -60, 'Pilar de esquina\nen el hueco del bloque', '#1f2320'),
        (8.0, 0.1, ZT - 0.15, -60, -110, 'Zuncho perimetral de coronación', '#a65f14'),
        (3.0, 2.5, Z0 + 2.65, -150, -170, 'Forjado de la suite\nvigas de madera + tablero', '#8a6a37'),
        (13.1, -3.0, 0.6, 90, 40, 'Pilares del porche 40 × 40\nde obra encalados', '#2e7d4f'),
        (-2.0, 1.0, 3.11, -60, -40, 'Sala de máquinas\nviguetas pretensadas (en obra)', '#5f655f'),
        (1.5, -0.1, -0.2, -60, 90, 'Zapata corrida ≈30 × 40\n(en obra, sin cálculo conocido)', '#8a6a37'),
    ]


def lab_B(v0, v1):
    return [
        (10.9, W - 0.1, 4.4, -60, -120, 'Espera de pilar vista en obra\n≈5,4 de la esquina del algarrobo', '#1f6fb2'),
        (13.75, W - 0.1, 5.0, -40, -130, 'Espera de pilar vista en obra\n≈2,6 de la esquina del algarrobo', '#1f6fb2'),
        (0.1, W - 0.1, 3.5, 120, -60, 'Pilar de esquina', '#1f2320'),
        ((v0 + v1) / 2, 0.1, Z0 + 2.85, 80, -120, 'Zuncho del ventanal (cara interior)\nvisto desde la entrada', '#c0392b'),
        (6.7, 4.53, Z0 + 1.4, -120, 170, 'Mástil de la escalera de caracol\napoyo y anclaje a definir', '#5f655f'),
        (6.7, 5.03, Z0 + 2.8, 60, -200, 'Pasarela metálica\n(a definir)', '#3c6e99'),
    ]


write('axo-A', -28, 26, 52, 1070, 520, lab_A, 'Estructura · vista desde el frontal A (ventanal y porche)')
write('axo-B', 180 - 28, 26, 52, 270, 560, lab_B, 'Estructura · vista desde el frontal B (entrada)')
print('ok')
