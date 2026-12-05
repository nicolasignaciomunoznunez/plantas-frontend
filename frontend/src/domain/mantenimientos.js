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
