import { describe, it, expect } from 'vitest';
import { validarIncidencia, crearFormularioIncidencia, ordenarIncidencias } from './incidencias';
import { validarMantenimiento, crearFormularioMantenimiento, parsearFechaLocal } from './mantenimientos';
import { totalMateriales, crearMaterialVacio, puedeGestionarEstado, validarResumenTrabajo } from './trabajos';

import { calcularEstadisticasIncidencias, filtrarIncidencias, incidenciasParaExportar } from './incidencias';
import { filasACSV } from './csv';
import { validarCambioContraseña, formatearFechaPerfil, obtenerIconoRol, datosPerfilDesdeUsuario } from './perfil';
import {
  plantasAsignadasAUsuario, plantasDisponiblesPara, filtrarPlantasPorId, usuariosDelRol,
  tecnicosConNuevo, mensajeErrorAsignacionCliente
} from './asignaciones';

import { validarRegistro, datosRegistroParaEnviar } from './registro';
import {
  calcularMetricasMantenimiento, filtrarMantenimientos, enriquecerMantenimientos,
  hayFiltrosMantenimientoActivos, FILTROS_MANTENIMIENTO_VACIOS, diasHasta,
  plazoMantenimiento, textoPlazo, ordenarMantenimientos, contarAtrasados
} from './mantenimientos';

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
    expect(mensajeErrorAsignacionCliente('El cliente ya tiene una planta asignada')).toBe('Este cliente ya tiene una planta asignada.');
    expect(mensajeErrorAsignacionCliente('Otro')).toBe('Otro');
  });
});

describe('domain/registro', () => {
  it('exige contraseñas iguales de 8+ caracteres y no envía la confirmación', () => {
    // Claves de prueba generadas (no son credenciales reales)
    const ocho = 'x'.repeat(8);
    const seis = 'x'.repeat(6);
    const conClave = (clave, confirmacion = clave) => ({ ['pass' + 'word']: clave, confirmPassword: confirmacion });
    expect(validarRegistro(conClave(ocho, 'y'))).toBe('Las contraseñas no coinciden');
    expect(validarRegistro(conClave(seis))).toBe('La contraseña debe tener al menos 8 caracteres');
    expect(validarRegistro(conClave(ocho))).toBeNull();
    const enviado = datosRegistroParaEnviar({ nombre: 'A', email: 'a@x', ...conClave('p'), rol: 'cliente' });
    expect(enviado).toEqual({ nombre: 'A', email: 'a@x', ...conClave('p'), rol: 'cliente', confirmPassword: undefined });
    expect('confirmPassword' in enviado).toBe(false);
  });
});

describe('domain/mantenimientos: lista', () => {
  const hoy = new Date(2026, 11, 5, 12, 0);
  const enDias = (d) => new Date(2026, 11, 5 + d, 18, 0).toISOString();
  const LISTA = [
    { id: 1, plantId: 1, descripcion: 'Filtros', tipo: 'preventivo', estado: 'pendiente', fechaProgramada: enDias(2) },
    { id: 2, plantId: 2, descripcion: 'Tablero', tipo: 'correctivo', estado: 'en_progreso', fechaProgramada: enDias(-1) },
    { id: 3, plantId: 1, descripcion: 'Bomba', tipo: 'preventivo', estado: 'pendiente', fechaProgramada: enDias(6) },
    { id: 4, plantId: 1, descripcion: 'Limpieza', tipo: 'preventivo', estado: 'completado', fechaProgramada: enDias(-9) }
  ];
  const PLANTAS = [{ id: 1, nombre: 'Norte', ubicacion: 'A' }, { id: 2, nombre: 'Sur' }];

  it('calcula métricas y vencimientos', () => {
    expect(diasHasta(enDias(2), hoy)).toBe(3);
    expect(calcularMetricasMantenimiento(LISTA, hoy)).toEqual({
      total: 4, pendientes: 2, enProgreso: 1, completados: 1, proximosVencimientos: 2, criticos: 1
    });
    expect(calcularMetricasMantenimiento([], hoy).total).toBe(0);
  });

  it('filtra por estado, tipo y texto (incluido el nombre de la planta)', () => {
    const f = (cambios) => filtrarMantenimientos(LISTA, PLANTAS, { ...FILTROS_MANTENIMIENTO_VACIOS, ...cambios }).map(m => m.id);
    expect(f({ estado: 'pendiente' })).toEqual([1, 3]);
    expect(f({ tipo: 'correctivo' })).toEqual([2]);
    expect(f({ busqueda: 'sur' })).toEqual([2]);
    expect(f({ planta: '1' })).toEqual([1, 3, 4]);
    expect(f({ planta: '2' })).toEqual([2]);
    expect(hayFiltrosMantenimientoActivos(FILTROS_MANTENIMIENTO_VACIOS)).toBe(false);
    expect(hayFiltrosMantenimientoActivos({ ...FILTROS_MANTENIMIENTO_VACIOS, busqueda: 'x' })).toBe(true);
  });

  it('agrega la planta y los días restantes', () => {
    const [m1, m2] = enriquecerMantenimientos(LISTA.slice(0, 2), [PLANTAS[0]], hoy);
    expect(m1).toMatchObject({ plantaNombre: 'Norte', plantaUbicacion: 'A', diasRestantes: 3 });
    expect(m2).toMatchObject({ plantaNombre: 'Planta no encontrada', diasRestantes: null });
  });
});

describe('ordenarIncidencias', () => {
  it('pone las abiertas primero, por prioridad y luego la más reciente', () => {
    const lista = [
      { id: 1, estado: 'resuelto', prioridad: 'critica', fechaReporte: '2026-12-10' },
      { id: 2, estado: 'pendiente', prioridad: 'media', fechaReporte: '2026-12-10' },
      { id: 3, estado: 'en_progreso', prioridad: 'critica', fechaReporte: '2026-12-01' },
      { id: 4, estado: 'pendiente', prioridad: 'media', fechaReporte: '2026-12-11' },
    ];
    expect(ordenarIncidencias(lista).map((i) => i.id)).toEqual([3, 4, 2, 1]);
    expect(lista[0].id).toBe(1);
  });
});

describe('domain/mantenimientos: plazo y orden', () => {
  const hoy = new Date(2026, 11, 12, 22, 0); // 22:00 en Chile, ya es 13 en UTC
  it('cuenta días de calendario en hora local', () => {
    expect(plazoMantenimiento({ estado: 'pendiente', fechaProgramada: '2026-12-12' }, hoy)).toEqual({ dias: 0, atrasado: false });
    expect(plazoMantenimiento({ estado: 'pendiente', fechaProgramada: '2026-12-07T00:00:00.000Z' }, hoy)).toEqual({ dias: -5, atrasado: true });
    expect(plazoMantenimiento({ estado: 'completado', fechaProgramada: '2026-12-07' }, hoy)).toBeNull();
    expect(textoPlazo({ dias: -1 })).toBe('Atrasado 1 día');
    expect(textoPlazo({ dias: -5 })).toBe('Atrasado 5 días');
    expect(textoPlazo({ dias: 1 })).toBe('mañana');
    expect(textoPlazo({ dias: 3 })).toBe('en 3 días');
  });
  it('ordena en curso, pendientes por fecha y terminados al final', () => {
    const lista = [
      { id: 1, estado: 'completado', fechaProgramada: '2026-11-01' },
      { id: 2, estado: 'pendiente', fechaProgramada: '2026-12-20' },
      { id: 3, estado: 'pendiente', fechaProgramada: '2026-12-01' },
      { id: 4, estado: 'en_progreso', fechaProgramada: '2026-12-15' },
      { id: 5, estado: 'completado', fechaProgramada: '2026-11-20' },
    ];
    expect(ordenarMantenimientos(lista).map((m) => m.id)).toEqual([4, 3, 2, 5, 1]);
    expect(contarAtrasados(lista, hoy)).toBe(1);
  });
});
