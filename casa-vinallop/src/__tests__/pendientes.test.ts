import { describe, expect, it } from 'vitest';
import { PENDIENTES, PENDIENTE_QUIEN, PENDIENTE_TEMAS } from '../data/pendientes';
import { BASE_ID, baseVariant, variantLabel } from '../state/store';

describe('pendientes de la obra', () => {
  it('tienen identificador único, quién, tema, prioridad y fecha válidos', () => {
    expect(new Set(PENDIENTES.map((p) => p.id)).size).toBe(PENDIENTES.length);
    for (const p of PENDIENTES) {
      expect(PENDIENTE_QUIEN).toContain(p.quien);
      expect(PENDIENTE_TEMAS).toContain(p.tema);
      expect(['alta', 'media', 'baja']).toContain(p.prioridad);
      expect(p.desde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.titulo.length).toBeGreaterThan(5);
    }
  });
  it('no atribuyen validaciones a ningún técnico', () => {
    for (const p of PENDIENTES) expect(`${p.titulo} ${p.detalle}`).not.toMatch(/validad[oa] por|aprobad[oa] por el (arquitecto|técnico)/i);
  });
});

describe('nombre de la variante base', () => {
  it('dice qué planta alta lleva', () => {
    const b = baseVariant();
    expect(b.id).toBe(BASE_ID);
    expect(variantLabel(b)).toBe('Base · altell (actual)');
    expect(variantLabel({ ...b, options: { ...b.options, plantaAlta: 'caracol' } })).toBe('Base · vinoteca y caracol (R11)');
    expect(variantLabel({ ...b, id: 'v1', name: 'Mi variante' })).toBe('Mi variante');
  });
});
