// Reglas de negocio de incidencias, sin dependencias de React ni del navegador.
// Se pueden reutilizar tal cual en la app móvil.
import { validarDescripcion, validarResumenTrabajo } from './trabajos';

export const ESTADOS_INCIDENCIA = {
  pendiente: { label: 'Pendiente', color: 'text-warning-700 bg-warning-50 border-warning-200' },
  en_progreso: { label: 'En Progreso', color: 'text-primary-600 bg-primary-50 border-primary-200' },
  resuelto: { label: 'Resuelto', color: 'text-success-600 bg-success-50 border-success-200' }
};

export const crearFormularioIncidencia = (incidencia, plantaPreSeleccionada) => (
  incidencia
    ? {
        plantId: incidencia.plantId || '',
        titulo: incidencia.titulo || '',
        descripcion: incidencia.descripcion || '',
        estado: incidencia.estado || 'pendiente'
      }
    : {
        plantId: plantaPreSeleccionada || '',
        titulo: '',
        descripcion: '',
        estado: 'pendiente'
      }
);

/**
 * Valida el formulario de incidencia. Devuelve los mensajes de error por campo;
 * si el objeto está vacío, el formulario es válido.
 */
export function validarIncidencia(formData, { modoCompletar = false, resumenTrabajo = '' } = {}) {
  const errores = {};

  if (!formData.plantId) {
    errores.plantId = 'Selecciona una planta';
  }

  if (!formData.titulo.trim()) {
    errores.titulo = 'El título es requerido';
  } else if (formData.titulo.trim().length < 5) {
    errores.titulo = 'El título debe tener al menos 5 caracteres';
  }

  const errorDescripcion = validarDescripcion(formData.descripcion);
  if (errorDescripcion) errores.descripcion = errorDescripcion;

  if (modoCompletar) {
    const errorResumen = validarResumenTrabajo(resumenTrabajo);
    if (errorResumen) errores.resumenTrabajo = errorResumen;
  }

  return errores;
}
