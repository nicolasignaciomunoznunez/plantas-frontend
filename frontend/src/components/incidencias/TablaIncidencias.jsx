import { useState } from 'react';
import { clsx } from 'clsx';
import { useIncidenciasStore } from '../../stores/incidenciasStore';
import { ESTADO_INCIDENCIA, PRIORIDAD_INCIDENCIA, formatearFecha } from './estilosIncidencia';

const Chip = ({ estilo }) => (
  <span className={clsx('inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold', estilo?.chip || 'bg-secondary-100 text-secondary-700')}>
    {estilo?.etiqueta || 'Sin dato'}
  </span>
);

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

// Cambiar estado, completar y descargar el PDF de una incidencia (tabla y lista móvil)
function useAccionesIncidencia(incidencia, { onCompletar, onCambiarEstado }) {
  const { generarReportePDF } = useIncidenciasStore();
  const [ocupado, setOcupado] = useState(false);

  const cambiarEstado = async (nuevo) => {
    if (nuevo === incidencia.estado) return;
    // Resolver abre "Completar" para registrar fotos, materiales y el reporte
    if (nuevo === 'resuelto') {
      onCompletar(incidencia);
      return;
    }
    setOcupado(true);
    try {
      await onCambiarEstado(incidencia.id, nuevo);
    } finally {
      setOcupado(false);
    }
  };

  const descargarPDF = async () => {
    setOcupado(true);
    try {
      await generarReportePDF(incidencia.id);
    } catch (error) {
      console.error('Error al descargar PDF:', error);
    } finally {
      setOcupado(false);
    }
  };

  return { ocupado, cambiarEstado, descargarPDF, resuelta: incidencia.estado === 'resuelto' };
}

const SelectorEstado = ({ incidencia, ocupado, onCambiar }) => (
  <select
    value={incidencia.estado}
    onChange={(e) => onCambiar(e.target.value)}
    disabled={ocupado}
    aria-label={`Estado de ${incidencia.titulo}`}
    className={clsx(
      'rounded-md border-0 py-1 pl-2 pr-7 text-xs font-semibold focus:ring-2 focus:ring-primary-500',
      ESTADO_INCIDENCIA[incidencia.estado]?.chip
    )}
  >
    <option value="pendiente">Pendiente</option>
    <option value="en_progreso">En progreso</option>
    <option value="resuelto">Resuelta</option>
  </select>
);

function AccionesIncidencia({ incidencia, acciones, onEditar, onCompletar }) {
  const { ocupado, resuelta, descargarPDF } = acciones;
  return (
    <div className="flex justify-end gap-1">
      {resuelta ? (
        <BotonIcono etiqueta={`Descargar PDF de ${incidencia.titulo}`} onClick={descargarPDF} disabled={ocupado}>
          <path d="M12 10v6m0 0l-3-3m3 3l3-3M17 21H7a2 2 0 01-2-2V5a2 2 0 012-2h5.6L19 9.4V19a2 2 0 01-2 2z" />
        </BotonIcono>
      ) : (
        <BotonIcono etiqueta={`Completar ${incidencia.titulo}`} onClick={() => onCompletar(incidencia)} disabled={ocupado}>
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </BotonIcono>
      )}
      <BotonIcono etiqueta={`Editar ${incidencia.titulo}`} onClick={() => onEditar(incidencia)} disabled={ocupado}>
        <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8z" />
      </BotonIcono>
    </div>
  );
}

function FilaIncidencia({ incidencia, puedeGestionar, onEditar, onCompletar, onCambiarEstado }) {
  const acciones = useAccionesIncidencia(incidencia, { onCompletar, onCambiarEstado });
  const { ocupado, cambiarEstado } = acciones;

  return (
    <tr className={clsx('hover:bg-secondary-50/60', ocupado && 'opacity-60')}>
      <td className="px-5 py-3 text-secondary-500 tabular-nums">#{incidencia.id}</td>
      <th scope="row" className="px-3 py-3 text-left font-medium text-secondary-900">
        <span className="block">{incidencia.titulo}</span>
        <span className="block text-[13px] font-normal text-secondary-500">
          {incidencia.plantaNombre || `Planta ${incidencia.plantId}`}
        </span>
      </th>
      <td className="px-3 py-3"><Chip estilo={PRIORIDAD_INCIDENCIA[incidencia.prioridad]} /></td>
      <td className="px-3 py-3">
        {puedeGestionar ? (
          <SelectorEstado incidencia={incidencia} ocupado={ocupado} onCambiar={cambiarEstado} />
        ) : (
          <Chip estilo={ESTADO_INCIDENCIA[incidencia.estado]} />
        )}
      </td>
      <td className="px-3 py-3 text-secondary-500 whitespace-nowrap">{formatearFecha(incidencia.fechaReporte)}</td>
      <td className="px-5 py-3">
        {puedeGestionar && (
          <AccionesIncidencia incidencia={incidencia} acciones={acciones} onEditar={onEditar} onCompletar={onCompletar} />
        )}
      </td>
    </tr>
  );
}

// Lista de incidencias en tabla (escritorio). En móvil se usan tarjetas.
export default function TablaIncidencias({ incidencias, puedeGestionar, onEditar, onCompletar, onCambiarEstado }) {
  return (
    <table className="w-full text-sm">
      <thead className="bg-secondary-50 text-xs text-secondary-500">
        <tr>
          <th scope="col" className="w-[9%] text-left font-semibold px-5 py-2.5">N.º</th>
          <th scope="col" className="text-left font-semibold px-3 py-2.5">Asunto</th>
          <th scope="col" className="w-[11%] text-left font-semibold px-3 py-2.5">Prioridad</th>
          <th scope="col" className="w-[15%] text-left font-semibold px-3 py-2.5">Estado</th>
          <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Reportada</th>
          <th scope="col" className="w-[12%] px-5 py-2.5"><span className="sr-only">Acciones</span></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-secondary-100">
        {incidencias.map((incidencia) => (
          <FilaIncidencia
            key={incidencia.id}
            incidencia={incidencia}
            puedeGestionar={puedeGestionar}
            onEditar={onEditar}
            onCompletar={onCompletar}
            onCambiarEstado={onCambiarEstado}
          />
        ))}
      </tbody>
    </table>
  );
}

function ItemIncidenciaMovil({ incidencia, puedeGestionar, onEditar, onCompletar, onCambiarEstado }) {
  const acciones = useAccionesIncidencia(incidencia, { onCompletar, onCambiarEstado });
  return (
    <li className={clsx('px-4 py-3.5', acciones.ocupado && 'opacity-60')}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-secondary-900 font-sans">{incidencia.titulo}</h3>
          <p className="text-[13px] text-secondary-500">
            #{incidencia.id} · {incidencia.plantaNombre || `Planta ${incidencia.plantId}`} · {formatearFecha(incidencia.fechaReporte)}
          </p>
        </div>
        <Chip estilo={PRIORIDAD_INCIDENCIA[incidencia.prioridad]} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        {puedeGestionar ? (
          <SelectorEstado incidencia={incidencia} ocupado={acciones.ocupado} onCambiar={acciones.cambiarEstado} />
        ) : (
          <Chip estilo={ESTADO_INCIDENCIA[incidencia.estado]} />
        )}
        {puedeGestionar && (
          <AccionesIncidencia incidencia={incidencia} acciones={acciones} onEditar={onEditar} onCompletar={onCompletar} />
        )}
      </div>
    </li>
  );
}

// La misma lista en móvil: filas apiladas con estado y acciones abajo
export function ListaIncidenciasMovil({ incidencias, ...props }) {
  return (
    <ul className="divide-y divide-secondary-100">
      {incidencias.map((incidencia) => (
        <ItemIncidenciaMovil key={incidencia.id} incidencia={incidencia} {...props} />
      ))}
    </ul>
  );
}
