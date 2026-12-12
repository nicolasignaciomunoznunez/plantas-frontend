// Etiquetas y colores de estado y prioridad de una incidencia (tabla y tarjetas)
export const ESTADO_INCIDENCIA = {
  pendiente: { etiqueta: 'Pendiente', chip: 'bg-warning-50 text-warning-800' },
  en_progreso: { etiqueta: 'En progreso', chip: 'bg-primary-50 text-primary-700' },
  resuelto: { etiqueta: 'Resuelta', chip: 'bg-success-50 text-success-700' },
};

export const PRIORIDAD_INCIDENCIA = {
  critica: { etiqueta: 'Crítica', chip: 'bg-error-50 text-error-700' },
  alta: { etiqueta: 'Alta', chip: 'bg-orange-50 text-orange-700' },
  media: { etiqueta: 'Media', chip: 'bg-secondary-100 text-secondary-700' },
  baja: { etiqueta: 'Baja', chip: 'bg-secondary-100 text-secondary-600' },
};

export const formatearFecha = (fecha) => {
  if (!fecha) return '—';
  const f = new Date(fecha);
  return Number.isNaN(f.getTime()) ? '—' : f.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
};
