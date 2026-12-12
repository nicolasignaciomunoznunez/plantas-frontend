import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { estadoPlanta } from '../../domain/dashboard';

// Forma además de color, para que el estado se distinga sin depender del color
const MARCA = {
  success: 'rounded-full bg-success-600',
  warning: 'rotate-45 rounded-[2px] bg-warning-500',
  error: 'rounded-[2px] bg-error-600',
};
const TEXTO = { success: 'text-secondary-500', warning: 'text-warning-800', error: 'text-error-700' };

// Lista breve de plantas con su estado y las incidencias pendientes de cada una
export default function EstadoPlantas({ plantas }) {
  return (
    <section className="card overflow-hidden" aria-labelledby="titulo-plantas">
      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-secondary-200">
        <h2 id="titulo-plantas" className="flex-1 text-base font-semibold text-secondary-900 font-sans">Estado de plantas</h2>
        <Link to="/plantas" className="text-sm font-semibold text-primary-700 hover:text-primary-800">Ver todas</Link>
      </div>
      {plantas.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-secondary-500">Aún no tienes plantas asignadas.</p>
      ) : (
        <ul className="divide-y divide-secondary-100">
          {plantas.map((planta) => {
            const estado = estadoPlanta(planta);
            const pendientes = planta.estados?.incidenciasPendientes || 0;
            return (
              <li key={planta.id}>
                <Link to={`/plantas/${planta.id}`} className="flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-secondary-50">
                  <span aria-hidden="true" className={clsx('w-2.5 h-2.5 flex-shrink-0', MARCA[estado.tono])} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-secondary-900 truncate">{planta.nombre}</span>
                    <span className={clsx('block text-[13px] truncate', TEXTO[estado.tono])}>
                      {estado.etiqueta}{planta.ubicacion ? ` · ${planta.ubicacion}` : ''}
                    </span>
                  </span>
                  <span className="text-[13px] text-secondary-500 whitespace-nowrap">
                    {pendientes === 1 ? '1 abierta' : `${pendientes} abiertas`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
