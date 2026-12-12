import { useState } from 'react';
import { clsx } from 'clsx';
import { useMantenimientoStore } from '../../stores/mantenimientoStore';
import { plazoMantenimiento, textoPlazo, parsearFechaLocal } from '../../domain/mantenimientos';

const ESTADO_MANTENIMIENTO = {
  pendiente: { etiqueta: 'Pendiente', chip: 'bg-secondary-100 text-secondary-700' },
  en_progreso: { etiqueta: 'En progreso', chip: 'bg-primary-50 text-primary-700' },
  completado: { etiqueta: 'Completado', chip: 'bg-success-50 text-success-700' },
  cancelado: { etiqueta: 'Cancelado', chip: 'bg-secondary-100 text-secondary-500' },
};

const TIPO = { preventivo: 'Preventivo', correctivo: 'Correctivo', predictivo: 'Predictivo' };

const formatearFecha = (valor) => {
  if (!valor) return '—';
  const f = typeof valor === 'string' ? parsearFechaLocal(valor) : new Date(valor);
  return Number.isNaN(f.getTime()) ? '—' : f.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
};

const Chip = ({ estado }) => {
  const e = ESTADO_MANTENIMIENTO[estado] || ESTADO_MANTENIMIENTO.pendiente;
  return <span className={clsx('inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold', e.chip)}>{e.etiqueta}</span>;
};

// "Atrasado 5 días" como chip; "en 3 días" como texto gris
function Plazo({ mantenimiento }) {
  const plazo = plazoMantenimiento(mantenimiento);
  if (!plazo) return null;
  return plazo.atrasado ? (
    <span className="mt-0.5 inline-block whitespace-nowrap rounded-md bg-warning-50 px-2 py-0.5 text-xs font-semibold text-warning-800">
      {textoPlazo(plazo)}
    </span>
  ) : (
    <span className="block text-xs text-secondary-500">{textoPlazo(plazo)}</span>
  );
}

const BotonIcono = ({ etiqueta, onClick, disabled, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={etiqueta}
    title={etiqueta}
    className="p-2 rounded-md text-secondary-500 hover:text-secondary-900 hover:bg-secondary-100 disabled:opacity-40"
  >
    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      {children}
    </svg>
  </button>
);

// Acción principal según el estado (Iniciar, Completar o PDF) y los iconos de checklist y editar
function Acciones({ mantenimiento, onIniciar, onCompletar, onEditar, onChecklist }) {
  const { generarReportePDF } = useMantenimientoStore();
  const [ocupado, setOcupado] = useState(false);
  const nombre = mantenimiento.descripcion;

  const ejecutar = async (fn) => {
    setOcupado(true);
    try {
      await fn();
    } catch (error) {
      if (import.meta.env.DEV) console.error(error);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-1">
      {mantenimiento.estado === 'pendiente' && onIniciar && (
        <button type="button" onClick={() => ejecutar(() => onIniciar(mantenimiento))} disabled={ocupado} className="btn-secondary btn-sm">
          Iniciar
        </button>
      )}
      {mantenimiento.estado === 'en_progreso' && onCompletar && (
        <button type="button" onClick={() => onCompletar(mantenimiento)} disabled={ocupado} className="btn-secondary btn-sm">
          Completar
        </button>
      )}
      {mantenimiento.estado === 'completado' && (
        <BotonIcono etiqueta={`Descargar PDF de ${nombre}`} onClick={() => ejecutar(() => generarReportePDF(mantenimiento.id))} disabled={ocupado}>
          <path d="M12 10v6m0 0l-3-3m3 3l3-3M17 21H7a2 2 0 01-2-2V5a2 2 0 012-2h5.6L19 9.4V19a2 2 0 01-2 2z" />
        </BotonIcono>
      )}
      {onChecklist && (
        <BotonIcono etiqueta={`Checklist de ${nombre}`} onClick={() => onChecklist(mantenimiento)}>
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </BotonIcono>
      )}
      {onEditar && mantenimiento.estado !== 'completado' && (
        <BotonIcono etiqueta={`Editar ${nombre}`} onClick={() => onEditar(mantenimiento)}>
          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8z" />
        </BotonIcono>
      )}
    </div>
  );
}

const nombrePlanta = (m) => m.plantaNombre || (m.plantId ? `Planta ${m.plantId}` : '');

/**
 * Mantenimientos en tabla (escritorio) y filas apiladas (móvil).
 * Sin `puedeGestionar` no se muestran acciones. `mostrarPlanta` en false para el detalle de una planta.
 */
export default function TablaMantenimientos({ mantenimientos, puedeGestionar, mostrarPlanta = true, ...acciones }) {
  return (
    <>
      <table className="hidden lg:table w-full text-sm">
        <thead className="bg-secondary-50 text-xs text-secondary-500">
          <tr>
            <th scope="col" className="text-left font-semibold px-5 py-2.5">Mantenimiento</th>
            <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Tipo</th>
            <th scope="col" className="w-[17%] text-left font-semibold px-3 py-2.5">Programado</th>
            <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Estado</th>
            {puedeGestionar && <th scope="col" className="w-[20%] px-5 py-2.5"><span className="sr-only">Acciones</span></th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {mantenimientos.map((m) => (
            <tr key={m.id} className="hover:bg-secondary-50/60">
              <th scope="row" className="px-5 py-3 text-left font-medium text-secondary-900">
                <span className="block">{m.descripcion}</span>
                {mostrarPlanta && <span className="block text-[13px] font-normal text-secondary-500">{nombrePlanta(m)}</span>}
              </th>
              <td className="px-3 py-3 text-secondary-700">{TIPO[m.tipo] || m.tipo}</td>
              <td className="px-3 py-3 whitespace-nowrap">
                <span className="block text-secondary-700">{formatearFecha(m.fechaProgramada)}</span>
                <Plazo mantenimiento={m} />
              </td>
              <td className="px-3 py-3"><Chip estado={m.estado} /></td>
              {puedeGestionar && (
                <td className="px-5 py-3"><Acciones mantenimiento={m} {...acciones} /></td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="lg:hidden divide-y divide-secondary-100">
        {mantenimientos.map((m) => (
          <li key={m.id} className="px-4 py-3.5">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-secondary-900 font-sans">{m.descripcion}</h3>
                <p className="text-[13px] text-secondary-500">
                  {[mostrarPlanta && nombrePlanta(m), TIPO[m.tipo] || m.tipo, formatearFecha(m.fechaProgramada)].filter(Boolean).join(' · ')}
                </p>
                <Plazo mantenimiento={m} />
              </div>
              <Chip estado={m.estado} />
            </div>
            {puedeGestionar && (
              <div className="mt-2"><Acciones mantenimiento={m} {...acciones} /></div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
