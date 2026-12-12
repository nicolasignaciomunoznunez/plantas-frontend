import { useState } from 'react';
import { TIPOS_REPORTE } from '../../domain/reportes';

const formatearFecha = (fecha) => {
  if (!fecha) return '—';
  const texto = String(fecha);
  // "2026-11-30" o "2026-11-30T..." se lee como fecha local (sin correrse un día en Chile)
  const [a, m, d] = texto.slice(0, 10).split('-').map(Number);
  const f = a && m && d ? new Date(a, m - 1, d) : new Date(fecha);
  return Number.isNaN(f.getTime()) ? '—' : f.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
};

const BotonIcono = ({ etiqueta, onClick, disabled, peligro, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={etiqueta}
    title={etiqueta}
    className={`p-2 rounded-md disabled:opacity-40 ${peligro ? 'text-secondary-500 hover:text-error-700 hover:bg-error-50' : 'text-secondary-500 hover:text-secondary-900 hover:bg-secondary-100'}`}
  >
    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      {children}
    </svg>
  </button>
);

function Acciones({ reporte, titulo, onDescargar, onEliminar }) {
  const [ocupado, setOcupado] = useState(false);
  const ejecutar = async (fn) => {
    setOcupado(true);
    try {
      await fn(reporte.id);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="flex items-center justify-end gap-1">
      <button type="button" onClick={() => ejecutar(onDescargar)} disabled={ocupado} className="btn-secondary btn-sm" aria-label={`Descargar PDF de ${titulo}`}>
        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
        PDF
      </button>
      {onEliminar && (
        <BotonIcono etiqueta={`Eliminar ${titulo}`} onClick={() => ejecutar(onEliminar)} disabled={ocupado} peligro>
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </BotonIcono>
      )}
    </div>
  );
}

/** Reportes en tabla (escritorio) y filas apiladas (móvil). Sin `onEliminar` no se ofrece borrar. */
export default function TablaReportes({ reportes, plantas, onDescargar, onEliminar }) {
  const nombrePlanta = (r) => r.plantaNombre || plantas.find((p) => String(p.id) === String(r.plantId))?.nombre || `Planta ${r.plantId}`;
  const titulo = (r) => r.titulo || `Reporte de ${nombrePlanta(r)}`;

  return (
    <>
      <table className="hidden lg:table w-full text-sm">
        <thead className="bg-secondary-50 text-xs text-secondary-500">
          <tr>
            <th scope="col" className="text-left font-semibold px-5 py-2.5">Reporte</th>
            <th scope="col" className="w-[17%] text-left font-semibold px-3 py-2.5">Planta</th>
            <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Tipo</th>
            <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Fecha</th>
            <th scope="col" className="w-[15%] text-left font-semibold px-3 py-2.5">Generado por</th>
            <th scope="col" className="w-[14%] px-5 py-2.5"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {reportes.map((r) => (
            <tr key={r.id} className="hover:bg-secondary-50/60">
              <th scope="row" className="px-5 py-3 text-left font-medium text-secondary-900">
                <span className="block">{titulo(r)}</span>
                {r.descripcion && <span className="block text-[13px] font-normal text-secondary-500 line-clamp-1">{r.descripcion}</span>}
              </th>
              <td className="px-3 py-3 text-secondary-700">{nombrePlanta(r)}</td>
              <td className="px-3 py-3">
                <span className="inline-block whitespace-nowrap rounded-md bg-secondary-100 px-2 py-0.5 text-xs font-semibold text-secondary-700">
                  {TIPOS_REPORTE[r.tipo] || r.tipo || 'General'}
                </span>
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-secondary-700">{formatearFecha(r.fecha)}</td>
              <td className="px-3 py-3 text-secondary-500">{r.generadoPorNombre || '—'}</td>
              <td className="px-5 py-3"><Acciones reporte={r} titulo={titulo(r)} onDescargar={onDescargar} onEliminar={onEliminar} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="lg:hidden divide-y divide-secondary-100">
        {reportes.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-secondary-900 font-sans">{titulo(r)}</h3>
              <p className="text-[13px] text-secondary-500">
                {nombrePlanta(r)} · {TIPOS_REPORTE[r.tipo] || r.tipo || 'General'} · {formatearFecha(r.fecha)}
              </p>
            </div>
            <Acciones reporte={r} titulo={titulo(r)} onDescargar={onDescargar} onEliminar={onEliminar} />
          </li>
        ))}
      </ul>
    </>
  );
}
