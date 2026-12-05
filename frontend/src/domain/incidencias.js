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

export const FILTROS_ESTADO_INCIDENCIA = [
  { value: 'todos', label: 'Todos los estados' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'en_progreso', label: 'En Progreso' },
  { value: 'resuelto', label: 'Resueltos' }
];

/** Conteos por estado y críticas sin resolver. */
export const calcularEstadisticasIncidencias = (incidencias) => ({
  total: incidencias.length,
  pendientes: incidencias.filter(i => i.estado === 'pendiente').length,
  enProgreso: incidencias.filter(i => i.estado === 'en_progreso').length,
  resueltas: incidencias.filter(i => i.estado === 'resuelto').length,
  criticas: incidencias.filter(i => i.prioridad === 'critica' && i.estado !== 'resuelto').length
});

/** Filtra por estado ('todos' no filtra) y por texto en título, descripción, planta o prioridad. */
export function filtrarIncidencias(incidencias, { estado = 'todos', busqueda = '' } = {}) {
  const texto = busqueda.toLowerCase();
  return incidencias.filter(incidencia => {
    const coincideEstado = estado === 'todos' || incidencia.estado === estado;
    const coincideBusqueda = busqueda === '' ||
      incidencia.titulo?.toLowerCase().includes(texto) ||
      incidencia.descripcion?.toLowerCase().includes(texto) ||
      incidencia.plantaNombre?.toLowerCase().includes(texto) ||
      incidencia.prioridad?.toLowerCase().includes(texto);
    return coincideEstado && coincideBusqueda;
  });
}

/** Filas para exportar a CSV/Excel, con encabezados en español. */
export const incidenciasParaExportar = (incidencias) => incidencias.map(incidencia => ({
  'ID': incidencia.id,
  'Título': incidencia.titulo,
  'Descripción': incidencia.descripcion,
  'Estado': incidencia.estado,
  'Prioridad': incidencia.prioridad,
  'Planta': incidencia.plantaNombre,
  'Fecha Reporte': incidencia.fechaReporte,
  'Fecha Resolución': incidencia.fechaResolucion || 'N/A',
  'Reportado Por': incidencia.reportadoPor || 'N/A'
}));
