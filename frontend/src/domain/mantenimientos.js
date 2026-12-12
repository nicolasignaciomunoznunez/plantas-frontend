// Reglas de negocio de mantenimientos, sin dependencias de React ni del navegador.
// Se pueden reutilizar tal cual en la app móvil.
import { validarDescripcion, validarResumenTrabajo } from './trabajos';

export const TIPOS_MANTENIMIENTO = [
  { value: 'preventivo', label: 'Preventivo', ayuda: 'Mantenimiento programado para prevenir fallos' },
  { value: 'correctivo', label: 'Correctivo', ayuda: 'Mantenimiento para corregir fallos existentes' }
];

export const ESTADOS_MANTENIMIENTO = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_progreso', label: 'En Progreso' },
  { value: 'completado', label: 'Completado' }
];

export const crearFormularioMantenimiento = (mantenimiento, plantaPreSeleccionada) => (
  mantenimiento
    ? {
        plantId: mantenimiento.plantId || '',
        tipo: mantenimiento.tipo || 'preventivo',
        descripcion: mantenimiento.descripcion || '',
        fechaProgramada: mantenimiento.fechaProgramada
          ? new Date(mantenimiento.fechaProgramada).toISOString().split('T')[0]
          : '',
        estado: mantenimiento.estado || 'pendiente'
      }
    : {
        plantId: plantaPreSeleccionada || '',
        tipo: 'preventivo',
        descripcion: '',
        fechaProgramada: '',
        estado: 'pendiente'
      }
);

/**
 * Interpreta "YYYY-MM-DD" en hora local. Con new Date("YYYY-MM-DD") se toma como UTC
 * y en Chile (UTC-3) la fecha de hoy quedaba como "ayer" después de las 21:00.
 */
export function parsearFechaLocal(fecha) {
  const [anio, mes, dia] = fecha.slice(0, 10).split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

/**
 * Valida el formulario de mantenimiento. Devuelve los mensajes de error por campo;
 * si el objeto está vacío, el formulario es válido. `hoy` se puede inyectar en pruebas.
 */
export function validarMantenimiento(formData, { modoCompletar = false, resumenTrabajo = '', hoy = new Date() } = {}) {
  const errores = {};

  if (!formData.plantId) {
    errores.plantId = 'Selecciona una infraestructura';
  }

  const errorDescripcion = validarDescripcion(formData.descripcion);
  if (errorDescripcion) errores.descripcion = errorDescripcion;

  if (!formData.fechaProgramada) {
    errores.fechaProgramada = 'La fecha programada es requerida';
  } else {
    const inicioDeHoy = new Date(hoy);
    inicioDeHoy.setHours(0, 0, 0, 0);
    if (parsearFechaLocal(formData.fechaProgramada) < inicioDeHoy) {
      errores.fechaProgramada = 'La fecha no puede ser en el pasado';
    }
  }

  if (modoCompletar) {
    const errorResumen = validarResumenTrabajo(resumenTrabajo);
    if (errorResumen) errores.resumenTrabajo = errorResumen;
  }

  return errores;
}

export const FILTROS_MANTENIMIENTO_VACIOS = {
  estado: 'todos',
  tipo: 'todos',
  planta: 'todas',
  busqueda: ''
};

export const FILTROS_ESTADO_MANTENIMIENTO = [
  { value: 'todos', label: 'Todos los estados' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_progreso', label: 'En Progreso' },
  { value: 'completado', label: 'Completado' }
];

export const FILTROS_TIPO_MANTENIMIENTO = [
  { value: 'todos', label: 'Todos los tipos' },
  { value: 'preventivo', label: 'Preventivo' },
  { value: 'correctivo', label: 'Correctivo' },
  { value: 'predictivo', label: 'Predictivo' }
];

/** Estado al que filtra cada tarjeta de métricas al pulsarla. */
export const ESTADO_POR_METRICA = {
  pendientes: 'pendiente',
  proximosVencimientos: 'pendiente',
  criticos: 'pendiente',
  enProgreso: 'en_progreso',
  completados: 'completado'
};

const MS_POR_DIA = 1000 * 60 * 60 * 24;

/** Días (redondeados hacia arriba) entre hoy y la fecha programada; negativo si ya pasó. */
export const diasHasta = (fecha, hoy = new Date()) => Math.ceil((new Date(fecha) - hoy) / MS_POR_DIA);

/** Conteos por estado, pendientes que vencen en 7 días y críticos (3 días o menos). */
export function calcularMetricasMantenimiento(mantenimientos, hoy = new Date()) {
  if (mantenimientos.length === 0) {
    return { total: 0, pendientes: 0, enProgreso: 0, completados: 0, proximosVencimientos: 0, criticos: 0 };
  }

  const pendientes = mantenimientos.filter(m => m.estado === 'pendiente');
  const venceEn = (maxDias) => pendientes.filter(m => {
    const dias = diasHasta(m.fechaProgramada, hoy);
    return dias <= maxDias && dias >= 0;
  }).length;

  return {
    total: mantenimientos.length,
    pendientes: pendientes.length,
    enProgreso: mantenimientos.filter(m => m.estado === 'en_progreso').length,
    completados: mantenimientos.filter(m => m.estado === 'completado').length,
    proximosVencimientos: venceEn(7),
    criticos: venceEn(3)
  };
}

export const hayFiltrosMantenimientoActivos = (filtros) =>
  filtros.estado !== 'todos' || filtros.tipo !== 'todos' || filtros.planta !== 'todas' || filtros.busqueda !== '';

/** Aplica los filtros de estado, tipo, planta y texto (en descripción, planta, tipo, estado o prioridad). */
export function filtrarMantenimientos(mantenimientos, plantas, filtros) {
  return mantenimientos.filter(mantenimiento => {
    if (filtros.estado !== 'todos' && mantenimiento.estado !== filtros.estado) return false;
    if (filtros.tipo !== 'todos' && mantenimiento.tipo !== filtros.tipo) return false;

    if (filtros.planta !== 'todas') {
      const planta = plantas.find(p => p.id === mantenimiento.plantId);
      // El select entrega el id como texto; se compara como texto para que el filtro funcione
      if (!planta || String(planta.id) !== String(filtros.planta)) return false;
    }

    if (filtros.busqueda) {
      const busqueda = filtros.busqueda.toLowerCase();
      const planta = plantas.find(p => p.id === mantenimiento.plantId);
      const nombrePlanta = planta?.nombre?.toLowerCase() || '';

      return (
        mantenimiento.descripcion?.toLowerCase().includes(busqueda) ||
        nombrePlanta.includes(busqueda) ||
        mantenimiento.tipo?.toLowerCase().includes(busqueda) ||
        mantenimiento.estado?.toLowerCase().includes(busqueda) ||
        mantenimiento.prioridad?.toLowerCase().includes(busqueda)
      );
    }

    return true;
  });
}

/** Agrega nombre y ubicación de la planta y, si está pendiente, los días que faltan. */
export const enriquecerMantenimientos = (mantenimientos, plantas, hoy = new Date()) =>
  mantenimientos.map(mantenimiento => {
    const planta = plantas.find(p => p.id === mantenimiento.plantId);
    const diasRestantes = mantenimiento.estado === 'pendiente' && mantenimiento.fechaProgramada
      ? diasHasta(mantenimiento.fechaProgramada, hoy)
      : null;

    return {
      ...mantenimiento,
      plantaNombre: planta?.nombre || 'Planta no encontrada',
      plantaUbicacion: planta?.ubicacion || '',
      diasRestantes
    };
  });

/** Filas para exportar a CSV, con encabezados en español. */
export const mantenimientosParaExportar = (mantenimientos) => mantenimientos.map(m => ({
  'ID': m.id,
  'Descripción': m.descripcion,
  'Tipo': m.tipo,
  'Estado': m.estado,
  'Prioridad': m.prioridad,
  'Planta': m.plantaNombre,
  'Fecha Programada': m.fechaProgramada,
  'Fecha Completado': m.fechaCompletado || 'N/A',
  'Días Restantes': m.diasRestantes || 'N/A'
}));

const inicioDelDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/**
 * Plazo de un mantenimiento no terminado, contando días de calendario en hora local:
 * { dias, atrasado }. `dias` es negativo si la fecha ya pasó. null si está completado
 * o no tiene fecha.
 */
export function plazoMantenimiento(mantenimiento, hoy = new Date()) {
  if (!mantenimiento?.fechaProgramada || ['completado', 'cancelado'].includes(mantenimiento.estado)) return null;
  const f = typeof mantenimiento.fechaProgramada === 'string'
    ? parsearFechaLocal(mantenimiento.fechaProgramada)
    : new Date(mantenimiento.fechaProgramada);
  if (Number.isNaN(f.getTime())) return null;
  const dias = Math.round((inicioDelDia(f) - inicioDelDia(hoy)) / MS_POR_DIA);
  return { dias, atrasado: dias < 0 };
}

/** Texto del plazo: "Atrasado 5 días", "hoy", "mañana", "en 3 días". */
export function textoPlazo(plazo) {
  if (!plazo) return '';
  const { dias } = plazo;
  if (dias < 0) return `Atrasado ${-dias === 1 ? '1 día' : `${-dias} días`}`;
  if (dias === 0) return 'hoy';
  if (dias === 1) return 'mañana';
  return `en ${dias} días`;
}

const ORDEN_ESTADO = { en_progreso: 0, pendiente: 1, completado: 2, cancelado: 3 };

/** En curso primero, luego pendientes por fecha (los atrasados arriba) y al final los terminados, del más reciente al más antiguo. */
export function ordenarMantenimientos(mantenimientos) {
  const ms = (m) => (m.fechaProgramada ? new Date(m.fechaProgramada).getTime() : Infinity);
  return [...mantenimientos].sort((a, b) => {
    const oa = ORDEN_ESTADO[a.estado] ?? 9;
    const ob = ORDEN_ESTADO[b.estado] ?? 9;
    if (oa !== ob) return oa - ob;
    return oa >= 2 ? ms(b) - ms(a) : ms(a) - ms(b);
  });
}

/** Cuántos mantenimientos no terminados ya pasaron su fecha. */
export const contarAtrasados = (mantenimientos, hoy = new Date()) =>
  mantenimientos.filter((m) => plazoMantenimiento(m, hoy)?.atrasado).length;
