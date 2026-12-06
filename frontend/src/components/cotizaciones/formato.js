// Formatos y etiquetas compartidas de cotizaciones
export const TASA_IVA = 19;

export const formatearCLP = (monto) =>
  `$${Math.round(Number(monto) || 0).toLocaleString('es-CL')}`;

export const formatearFecha = (fecha) => {
  if (!fecha) return '-';
  const d = new Date(fecha);
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('es-CL');
};

export const ESTADOS = {
  borrador: { etiqueta: 'Borrador', clase: 'bg-secondary-100 text-secondary-700' },
  enviada: { etiqueta: 'Enviada', clase: 'bg-primary-100 text-primary-700' },
  aprobada: { etiqueta: 'Aprobada', clase: 'bg-success-50 text-success-600' },
  rechazada: { etiqueta: 'Rechazada', clase: 'bg-error-50 text-error-600' },
  vencida: { etiqueta: 'Vencida', clase: 'bg-warning-50 text-warning-600' }
};

// Mismo cálculo que el servidor (el servidor es el que manda): subtotales enteros,
// IVA redondeado, total = neto + IVA
export const calcularTotales = (items) => {
  const neto = items.reduce((suma, item) => {
    const cantidad = Math.round((Number(item.cantidad) || 0) * 100) / 100;
    const precio = Math.round(Number(item.precio_unitario) || 0);
    return suma + Math.round(cantidad * precio);
  }, 0);
  const iva = Math.round(neto * TASA_IVA / 100);
  return { neto, iva, total: neto + iva };
};
