import { describe, it, expect } from 'vitest';
import { validarIncidencia, crearFormularioIncidencia } from './incidencias';
import { validarMantenimiento, crearFormularioMantenimiento, parsearFechaLocal } from './mantenimientos';
import { totalMateriales, crearMaterialVacio, puedeGestionarEstado, validarResumenTrabajo } from './trabajos';

const incidenciaValida = { plantId: 1, titulo: 'Bomba con fallas', descripcion: 'Se detiene cada hora', estado: 'pendiente' };

describe('domain/incidencias', () => {
  it('acepta un formulario completo', () => {
    expect(validarIncidencia(incidenciaValida)).toEqual({});
  });

  it('exige planta, título de 5+ y descripción de 10+', () => {
    expect(validarIncidencia({ plantId: '', titulo: 'abc', descripcion: 'corta' })).toEqual({
      plantId: 'Selecciona una planta',
      titulo: 'El título debe tener al menos 5 caracteres',
      descripcion: 'La descripción debe tener al menos 10 caracteres'
    });
  });

  it('al completar exige el resumen del trabajo', () => {
    expect(validarIncidencia(incidenciaValida, { modoCompletar: true, resumenTrabajo: '' }))
      .toEqual({ resumenTrabajo: 'El resumen del trabajo es requerido' });
  });

  it('crea el formulario inicial para nueva incidencia y para edición', () => {
    expect(crearFormularioIncidencia(null, 3)).toEqual({ plantId: 3, titulo: '', descripcion: '', estado: 'pendiente' });
    expect(crearFormularioIncidencia({ id: 1, plantId: 2, titulo: 'T' }, 3)).toEqual({ plantId: 2, titulo: 'T', descripcion: '', estado: 'pendiente' });
  });
});

describe('domain/mantenimientos', () => {
  const hoy = new Date(2026, 11, 5, 22, 30); // 5 de diciembre, 22:30 hora local

  it('acepta la fecha de hoy aunque sea de noche', () => {
    const form = { plantId: 1, descripcion: 'Cambio de filtros', fechaProgramada: '2026-12-05' };
    expect(validarMantenimiento(form, { hoy })).toEqual({});
  });

  it('rechaza fechas pasadas y campos vacíos', () => {
    expect(validarMantenimiento({ plantId: '', descripcion: '', fechaProgramada: '2026-12-04' }, { hoy })).toEqual({
      plantId: 'Selecciona una infraestructura',
      descripcion: 'La descripción es requerida',
      fechaProgramada: 'La fecha no puede ser en el pasado'
    });
  });

  it('parsea fechas en hora local', () => {
    const fecha = parsearFechaLocal('2026-12-05');
    expect([fecha.getFullYear(), fecha.getMonth(), fecha.getDate()]).toEqual([2026, 11, 5]);
  });

  it('crea el formulario inicial', () => {
    expect(crearFormularioMantenimiento(null, 4)).toMatchObject({ plantId: 4, tipo: 'preventivo', estado: 'pendiente' });
  });
});

describe('domain/trabajos', () => {
  it('suma el total de materiales', () => {
    expect(totalMateriales([{ cantidad: 2, costo: 1500 }, { cantidad: 1, costo: 500 }])).toBe(3500);
  });

  it('crea materiales vacíos con el nombre de campo indicado', () => {
    expect(crearMaterialVacio('material_nombre')).toEqual({ material_nombre: '', cantidad: 1, unidad: 'unidad', costo: 0 });
  });

  it('solo superadmin, admin y técnico gestionan estados', () => {
    expect(puedeGestionarEstado({ rol: 'tecnico' })).toBe(true);
    expect(puedeGestionarEstado({ rol: 'cliente' })).toBe(false);
    expect(puedeGestionarEstado(null)).toBe(false);
  });

  it('valida el largo mínimo del resumen', () => {
    expect(validarResumenTrabajo('corto')).toBe('El resumen debe tener al menos 20 caracteres');
    expect(validarResumenTrabajo('Se reemplazó la bomba y se probó el sistema')).toBeNull();
  });
});
