import { describe, it, expect } from 'vitest';
import {
  elementosQueRequierenAtencion, mantenimientosAtrasados, proximosMantenimientos,
  textoAntiguedad, diasDesde, estadoPlanta,
} from './dashboard';

const ahora = new Date('2026-12-12T12:00:00');
const hace = (dias) => new Date(ahora.getTime() - dias * 86400000).toISOString();

describe('resumen del dashboard', () => {
  const incidencias = [
    { id: 1, titulo: 'Alta vieja', prioridad: 'alta', estado: 'pendiente', fechaReporte: hace(5) },
    { id: 2, titulo: 'Crítica', prioridad: 'critica', estado: 'pendiente', fechaReporte: hace(0.1), plantaNombre: 'Norte 2' },
    { id: 3, titulo: 'Media', prioridad: 'media', estado: 'pendiente', fechaReporte: hace(1) },
    { id: 4, titulo: 'Crítica resuelta', prioridad: 'critica', estado: 'resuelto', fechaReporte: hace(1) },
  ];
  const mantenimientos = [
    { id: 10, descripcion: 'Filtros', estado: 'pendiente', fechaProgramada: hace(3), plantId: 7 },
    { id: 11, descripcion: 'Hecho', estado: 'completado', fechaProgramada: hace(3) },
    { id: 12, descripcion: 'Futuro', estado: 'pendiente', fechaProgramada: hace(-2) },
    { id: 13, descripcion: 'Más lejos', estado: 'en_progreso', fechaProgramada: hace(-5) },
  ];

  it('ordena crítica, atrasado y alta, y deja fuera media y resueltas', () => {
    const lista = elementosQueRequierenAtencion({ incidencias, mantenimientos }, ahora);
    expect(lista.map((e) => e.clave)).toEqual(['incidencia-2', 'mantenimiento-10', 'incidencia-1']);
    expect(lista[0].planta).toBe('Norte 2');
    expect(lista[1].planta).toBe('Planta 7');
  });

  it('respeta el límite', () => {
    expect(elementosQueRequierenAtencion({ incidencias, mantenimientos }, ahora, 1)).toHaveLength(1);
  });

  it('cuenta atrasados y próximos sin los completados', () => {
    expect(mantenimientosAtrasados(mantenimientos, ahora).map((m) => m.id)).toEqual([10]);
    expect(proximosMantenimientos(mantenimientos, ahora).map((m) => m.id)).toEqual([12, 13]);
  });

  it('muestra la antigüedad en horas o días', () => {
    expect(textoAntiguedad(hace(0.125), ahora)).toBe('3 h');
    expect(textoAntiguedad(hace(1), ahora)).toBe('1 día');
    expect(textoAntiguedad(hace(5), ahora)).toBe('5 días');
    expect(diasDesde(hace(5), ahora)).toBe(5);
    expect(textoAntiguedad('no es fecha', ahora)).toBe('');
  });

  it('traduce el estado de la planta', () => {
    expect(estadoPlanta({ estados: { planta: 'critical' } }).etiqueta).toBe('Crítica');
    expect(estadoPlanta({}).etiqueta).toBe('Operativa');
  });
});

describe('fechas solo con día', () => {
  it('se leen como fecha local y no como UTC', () => {
    const lista = proximosMantenimientos([{ id: 1, estado: 'pendiente', fechaProgramada: '2026-12-15' }], ahora);
    expect(lista[0].fecha.getDate()).toBe(15);
  });
});
