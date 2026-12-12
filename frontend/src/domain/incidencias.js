// Reglas de negocio de incidencias, sin dependencias de React ni del navegador.
// Se pueden reutilizar tal cual en la app móvil.
import { validarDescripcion, validarResumenTrabajo } from './trabajos';

export const ESTADOS_INCIDENCIA = {
  pendiente: { label: 'Pendiente', color: 'text-warning-700 bg-warning-50 border-warning-200' },
  en_progreso: { label: 'En Progreso', color: 'text-primary-600 bg-primary-50 border-primary-200' },
  resuelto: { label: 'Resuelto', color: 'text-success-600 bg-success-50 border-success-200' }
};

/**
 * Mensaje de confirmación tras guardar una incidencia.
 * `accion`: 'crear' | 'editar' | 'completar'. `aviso` es un texto opcional (p. ej. fotos sin subir).
 */
export function confirmacionIncidencia({ accion, incidencia, formData, aviso = null, incidenciaId }) {
  if (accion === 'completar') {
    return {
      titulo: 'Incidencia resuelta',
      detalle: `"${incidencia.titulo}" quedó marcada como resuelta.`,
      aviso,
      resuelta: true,
      incidenciaId: incidencia.id
    };
  }

  if (accion === 'editar') {
    const resuelta = formData.estado === 'resuelto' && incidencia.estado !== 'resuelto';
    const etiqueta = ESTADOS_INCIDENCIA[formData.estado]?.label || formData.estado;
    return {
      titulo: resuelta ? 'Incidencia resuelta' : 'Incidencia actualizada',
      detalle: formData.estado !== incidencia.estado
        ? `"${formData.titulo}" ahora está en estado ${etiqueta}.`
        : `Los cambios de "${formData.titulo}" se guardaron.`,
      resuelta,
      incidenciaId: incidencia.id
    };
  }

  return {
    titulo: 'Incidencia reportada',
    detalle: `"${formData.titulo}" se registró correctamente.`,
    aviso,
    resuelta: false,
    incidenciaId
  };
}

/** Texto para avisar un cambio de estado desde la lista. */
const ETIQUETAS_CAMBIO_ESTADO = { pendiente: 'Pendiente', en_progreso: 'En progreso', resuelto: 'Resuelto' };
export const mensajeCambioEstado = (estado) => `Estado cambiado a ${ETIQUETAS_CAMBIO_ESTADO[estado] || estado}`;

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

const PESO_PRIORIDAD = { critica: 0, alta: 1, media: 2, baja: 3 };
const PESO_ESTADO = { pendiente: 0, en_progreso: 1, resuelto: 2 };

/**
 * Orden de la lista: primero las abiertas (pendientes y en progreso) y las resueltas al
 * final; dentro de cada grupo, de la prioridad más alta a la más baja y luego la más reciente.
 */
export const ordenarIncidencias = (incidencias) => [...incidencias].sort((a, b) =>
  ((PESO_ESTADO[a.estado] ?? 0) === 2) - ((PESO_ESTADO[b.estado] ?? 0) === 2)
  || (PESO_PRIORIDAD[a.prioridad] ?? 4) - (PESO_PRIORIDAD[b.prioridad] ?? 4)
  || new Date(b.fechaReporte || 0) - new Date(a.fechaReporte || 0)
);
