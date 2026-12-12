import { Link } from 'react-router-dom';
import { usePlantasStore } from '../../stores/plantasStore';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import DialogoConfirmacion from '../ui/DialogoConfirmacion';
import MarcaEstado from '../ui/MarcaEstado';

// Estado guardado de la planta. Sin estado informado se considera operativa.
const ESTADOS = {
  activa: { etiqueta: 'Operativa', tono: 'success', texto: 'text-success-700' },
  mantenimiento: { etiqueta: 'En mantenimiento', tono: 'warning', texto: 'text-warning-800' },
  inactiva: { etiqueta: 'Inactiva', tono: 'neutral', texto: 'text-secondary-500' },
};
const estadoDe = (planta) => ESTADOS[planta.estado] || ESTADOS.activa;

const Estado = ({ planta }) => {
  const e = estadoDe(planta);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold ${e.texto}`}>
      <MarcaEstado tono={e.tono} />{e.etiqueta}
    </span>
  );
};

const BotonIcono = ({ etiqueta, onClick, peligro, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={etiqueta}
    title={etiqueta}
    className={`p-2 rounded-md text-secondary-500 ${peligro ? 'hover:text-error-700 hover:bg-error-50' : 'hover:text-secondary-900 hover:bg-secondary-100'}`}
  >
    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">{children}</svg>
  </button>
);

function Acciones({ planta, onEditar, onEliminar }) {
  return (
    <div className="flex items-center justify-end gap-1">
      {onEditar && (
        <BotonIcono etiqueta={`Editar ${planta.nombre}`} onClick={() => onEditar(planta)}>
          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8z" />
        </BotonIcono>
      )}
      {onEliminar && (
        <BotonIcono etiqueta={`Eliminar ${planta.nombre}`} onClick={() => onEliminar(planta)} peligro>
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </BotonIcono>
      )}
      <Link to={`/plantas/${planta.id}`} className="btn-secondary btn-sm" aria-label={`Abrir ${planta.nombre}`}>Abrir</Link>
    </div>
  );
}

/** Plantas en tabla (escritorio) y filas tocables (móvil). Sin `puedeGestionar` no se edita ni elimina. */
export default function ListaPlantas({ plantas, onEditarPlanta, puedeGestionar }) {
  const { eliminarPlanta } = usePlantasStore();
  const { confirmar, dialogo } = useConfirmacion();

  const eliminar = async (planta) => {
    const ok = await confirmar({
      titulo: `¿Eliminar ${planta.nombre}?`,
      mensaje: 'Se quitará del sistema junto con su asignación. Si solo dejó de operar, cámbiale el estado a Inactiva.',
      accion: 'Eliminar infraestructura',
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarPlanta(planta.id);
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error eliminando infraestructura:', error);
    }
  };

  const acciones = puedeGestionar ? { onEditar: onEditarPlanta, onEliminar: eliminar } : {};

  return (
    <>
      <table className="hidden lg:table w-full text-sm">
        <thead className="bg-secondary-50 text-xs text-secondary-500">
          <tr>
            <th scope="col" className="text-left font-semibold px-5 py-2.5">Planta</th>
            <th scope="col" className="w-[20%] text-left font-semibold px-3 py-2.5">Cliente</th>
            <th scope="col" className="w-[13%] text-left font-semibold px-3 py-2.5">Capacidad</th>
            <th scope="col" className="w-[17%] text-left font-semibold px-3 py-2.5">Estado</th>
            <th scope="col" className="w-[18%] px-5 py-2.5"><span className="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {plantas.map((p) => (
            <tr key={p.id} className="hover:bg-secondary-50/60">
              <th scope="row" className="px-5 py-3 text-left font-medium">
                <Link to={`/plantas/${p.id}`} className="block text-secondary-900 hover:text-primary-700">{p.nombre}</Link>
                <span className="block text-[13px] font-normal text-secondary-500">{p.ubicacion || 'Sin ubicación'}</span>
              </th>
              <td className="px-3 py-3 text-secondary-700">{p.clienteNombre || <span className="text-secondary-500">Sin asignar</span>}</td>
              <td className="px-3 py-3 text-secondary-700">{p.capacidad || '—'}</td>
              <td className="px-3 py-3"><Estado planta={p} /></td>
              <td className="px-5 py-3"><Acciones planta={p} {...acciones} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="lg:hidden divide-y divide-secondary-100">
        {plantas.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <Link to={`/plantas/${p.id}`} className="min-w-0 flex-1 px-4 py-3.5 hover:bg-secondary-50">
              <span className="block text-sm font-semibold text-secondary-900">{p.nombre}</span>
              <span className="block truncate text-[13px] text-secondary-500">
                {[p.ubicacion, p.clienteNombre].filter(Boolean).join(' · ') || 'Sin ubicación'}
              </span>
              <span className="mt-1 block"><Estado planta={p} /></span>
            </Link>
            {puedeGestionar && (
              <div className="flex pr-2">
                <BotonIcono etiqueta={`Editar ${p.nombre}`} onClick={() => onEditarPlanta(p)}>
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8z" />
                </BotonIcono>
              </div>
            )}
          </li>
        ))}
      </ul>
      <DialogoConfirmacion {...dialogo} />
    </>
  );
}
