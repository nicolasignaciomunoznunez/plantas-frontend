// Reglas del resumen (dashboard): qué requiere atención y qué viene después.
// JS puro, sin React, para poder reutilizarlo en la app móvil.

import { parsearFechaLocal } from './mantenimientos';

const DIA = 24 * 60 * 60 * 1000;

// "2026-12-10" (solo fecha) se lee como fecha local: new Date() la tomaría como UTC
// y en Chile mostraría el día anterior.
export const fecha = (valor) => {
  if (!valor) return null;
  const f = typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? parsearFechaLocal(valor) : new Date(valor);
  return Number.isNaN(f.getTime()) ? null : f;
};

const nombrePlanta = (item) => item.plantaNombre || item.planta?.nombre || (item.plantId ? `Planta ${item.plantId}` : 'Sin planta');

const estaAbierta = (incidencia) => incidencia.estado !== 'resuelto';
const estaPendiente = (mantenimiento) => !['completado', 'cancelado'].includes(mantenimiento.estado);

/** Mantenimientos no terminados cuya fecha programada ya pasó. */
export const mantenimientosAtrasados = (mantenimientos = [], ahora = new Date()) =>
  mantenimientos.filter((m) => estaPendiente(m) && fecha(m.fechaProgramada) && fecha(m.fechaProgramada) < ahora);

/** Días completos desde `desde` hasta `ahora` (0 si es hoy o futuro). */
export const diasDesde = (desde, ahora = new Date()) => {
  const f = fecha(desde);
  return f ? Math.max(0, Math.floor((ahora - f) / DIA)) : 0;
};

/** Texto corto para la antigüedad: "3 h", "1 día", "5 días". */
export const textoAntiguedad = (desde, ahora = new Date()) => {
  const f = fecha(desde);
  if (!f) return '';
  const horas = Math.max(0, Math.floor((ahora - f) / (60 * 60 * 1000)));
  if (horas < 24) return horas <= 1 ? '1 h' : `${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? '1 día' : `${dias} días`;
};

const PESO = { critica: 0, atrasado: 1, alta: 2 };

/**
 * Lista de "Requiere atención": incidencias abiertas críticas o altas y mantenimientos
 * atrasados, de lo más urgente a lo menos (crítica, atrasado, alta) y, dentro de cada
 * grupo, lo más antiguo primero.
 */
export function elementosQueRequierenAtencion({ incidencias = [], mantenimientos = [] }, ahora = new Date(), limite = 6) {
  const deIncidencias = incidencias
    .filter((i) => estaAbierta(i) && ['critica', 'alta'].includes(i.prioridad))
    .map((i) => ({
      clave: `incidencia-${i.id}`,
      tipo: 'incidencia',
      nivel: i.prioridad,
      titulo: i.titulo || 'Incidencia sin título',
      planta: nombrePlanta(i),
      desde: i.fechaReporte || i.createdAt,
      enProgreso: i.estado === 'en_progreso',
      href: '/incidencias',
    }));

  const deMantenimientos = mantenimientosAtrasados(mantenimientos, ahora).map((m) => ({
    clave: `mantenimiento-${m.id}`,
    tipo: 'mantenimiento',
    nivel: 'atrasado',
    titulo: m.descripcion || `Mantenimiento ${m.tipo || ''}`.trim(),
    planta: nombrePlanta(m),
    desde: m.fechaProgramada,
    enProgreso: m.estado === 'en_progreso',
    href: '/mantenimientos',
  }));

  return [...deIncidencias, ...deMantenimientos]
    .sort((a, b) => (PESO[a.nivel] - PESO[b.nivel]) || ((fecha(a.desde) || 0) - (fecha(b.desde) || 0)))
    .slice(0, limite);
}

/** Próximos mantenimientos no terminados, desde hoy, del más cercano al más lejano. */
export function proximosMantenimientos(mantenimientos = [], ahora = new Date(), limite = 4) {
  const inicioHoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return mantenimientos
    .filter((m) => estaPendiente(m) && fecha(m.fechaProgramada) && fecha(m.fechaProgramada) >= inicioHoy)
    .sort((a, b) => fecha(a.fechaProgramada) - fecha(b.fechaProgramada))
    .slice(0, limite)
    .map((m) => ({ ...m, planta: nombrePlanta(m), fecha: fecha(m.fechaProgramada) }));
}

/** Estado de una planta para el resumen, a partir de `planta.estados.planta` del backend. */
export const ESTADO_PLANTA = {
  optimal: { etiqueta: 'Operativa', tono: 'success' },
  attention: { etiqueta: 'Requiere atención', tono: 'warning' },
  critical: { etiqueta: 'Crítica', tono: 'error' },
};
export const estadoPlanta = (planta) => ESTADO_PLANTA[planta?.estados?.planta] || ESTADO_PLANTA.optimal;
