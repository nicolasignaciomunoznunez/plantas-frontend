import { describe, it, expect } from 'vitest';
import { validarIncidencia, crearFormularioIncidencia } from './incidencias';
import { validarMantenimiento, crearFormularioMantenimiento, parsearFechaLocal } from './mantenimientos';
import { totalMateriales, crearMaterialVacio, puedeGestionarEstado, validarResumenTrabajo } from './trabajos';

import { calcularEstadisticasIncidencias, filtrarIncidencias, incidenciasParaExportar } from './incidencias';
import { filasACSV } from './csv';
import { validarCambioContraseña, formatearFechaPerfil, obtenerIconoRol, datosPerfilDesdeUsuario } from './perfil';
import {
  plantasAsignadasAUsuario, plantasDisponiblesPara, filtrarPlantasPorId, usuariosDelRol,
  tecnicosConNuevo, mensajeErrorAsignacionCliente
} from './asignaciones';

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

const INCIDENCIAS = [
  { id: 1, titulo: 'Bomba', estado: 'pendiente', prioridad: 'critica', plantaNombre: 'Norte' },
  { id: 2, titulo: 'Fuga', estado: 'en_progreso', prioridad: 'media', plantaNombre: 'Sur' },
  { id: 3, titulo: 'Luz', estado: 'resuelto', prioridad: 'critica', plantaNombre: 'Sur' }
];

describe('domain/incidencias: lista', () => {
  it('cuenta por estado y críticas sin resolver', () => {
    expect(calcularEstadisticasIncidencias(INCIDENCIAS)).toEqual({ total: 3, pendientes: 1, enProgreso: 1, resueltas: 1, criticas: 1 });
  });

  it('filtra por estado y por texto sin distinguir mayúsculas', () => {
    expect(filtrarIncidencias(INCIDENCIAS, { busqueda: 'SUR' }).map(i => i.id)).toEqual([2, 3]);
    expect(filtrarIncidencias(INCIDENCIAS, { estado: 'resuelto', busqueda: 'sur' }).map(i => i.id)).toEqual([3]);
    expect(filtrarIncidencias(INCIDENCIAS)).toHaveLength(3);
  });

  it('exporta a CSV escapando comillas', () => {
    const csv = filasACSV(incidenciasParaExportar([{ id: 1, titulo: 'Dice "hola"' }]));
    expect(csv.split('\n')[0]).toBe('ID,Título,Descripción,Estado,Prioridad,Planta,Fecha Reporte,Fecha Resolución,Reportado Por');
    expect(csv).toContain('"Dice ""hola"""');
    expect(filasACSV([])).toBe('');
  });
});

describe('domain/perfil', () => {
  it('valida que las contraseñas coincidan y tengan 6+ caracteres', () => {
    expect(validarCambioContraseña({ nuevaContraseña: 'abcdef', confirmarContraseña: 'abcdeg' })).toBe('Las contraseñas no coinciden');
    expect(validarCambioContraseña({ nuevaContraseña: 'abc', confirmarContraseña: 'abc' })).toBe('La contraseña debe tener al menos 6 caracteres');
    expect(validarCambioContraseña({ nuevaContraseña: 'abcdef', confirmarContraseña: 'abcdef' })).toBeNull();
  });

  it('formatea fechas vacías e inválidas', () => {
    expect(formatearFechaPerfil(null)).toBe('Nunca');
    expect(formatearFechaPerfil('no-es-fecha')).toBe('Fecha inválida');
  });

  it('usa iconos y datos por defecto', () => {
    expect(obtenerIconoRol('admin')).toBe('👑');
    expect(obtenerIconoRol('otro')).toBe('👤');
    expect(datosPerfilDesdeUsuario(null)).toEqual({ nombre: '', email: '' });
  });
});

describe('domain/asignaciones', () => {
  const plantas = [{ id: 1 }, { id: 2, tecnicoId: 9 }, { id: 3 }];
  const completas = { 1: { tecnicos: [{ id: 7 }], clientes: [{ id: 8 }] }, 2: { tecnicos: [] } };

  it('encuentra plantas asignadas (muchos-a-muchos y campo antiguo)', () => {
    expect(plantasAsignadasAUsuario(plantas, completas, 7, 'tecnico').map(p => p.id)).toEqual([1]);
    expect(plantasAsignadasAUsuario(plantas, completas, 9, 'tecnico').map(p => p.id)).toEqual([2]);
    expect(plantasAsignadasAUsuario(plantas, completas, 8, 'cliente').map(p => p.id)).toEqual([1]);
  });

  it('calcula disponibles y filtra por id', () => {
    expect(plantasDisponiblesPara(plantas, [{ id: 1 }]).map(p => p.id)).toEqual([2, 3]);
    expect(filtrarPlantasPorId(plantas, '2').map(p => p.id)).toEqual([2]);
    expect(filtrarPlantasPorId(plantas, '')).toHaveLength(3);
  });

  it('excluye al usuario actual de la lista por rol', () => {
    expect(usuariosDelRol([{ id: 1, rol: 'tecnico' }, { id: 2, rol: 'tecnico' }, { id: 3, rol: 'cliente' }], 'tecnico', 1)).toEqual([{ id: 2, rol: 'tecnico' }]);
  });

  it('no duplica técnicos y traduce errores de clientes', () => {
    expect(tecnicosConNuevo({ tecnicos: [{ id: 7 }] }, 7)).toBeNull();
    expect(tecnicosConNuevo(undefined, 7)).toEqual([7]);
    expect(mensajeErrorAsignacionCliente('El cliente ya tiene una planta asignada')).toBe('❌ Este cliente ya tiene una planta asignada');
    expect(mensajeErrorAsignacionCliente('Otro')).toBe('❌ Error: Otro');
  });
});
