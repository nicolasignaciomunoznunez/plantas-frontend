import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { textoAntiguedad } from '../../domain/dashboard';

const NIVELES = {
  critica: { etiqueta: 'Crítica', chip: 'bg-error-50 text-error-700', barra: 'bg-error-600' },
  atrasado: { etiqueta: 'Atrasado', chip: 'bg-warning-50 text-warning-800', barra: 'bg-warning-500' },
  alta: { etiqueta: 'Alta', chip: 'bg-orange-50 text-orange-700', barra: 'bg-orange-500' },
};

const detalle = (e) => (e.tipo === 'incidencia' ? 'Incidencia' : 'Mantenimiento') + (e.enProgreso ? ' en progreso' : '');

// Lo que hay que atender hoy: incidencias críticas o altas abiertas y mantenimientos atrasados.
// Tabla en escritorio y lista tocable en móvil.
export default function RequiereAtencion({ elementos }) {
  return (
    <section className="card overflow-hidden" aria-labelledby="titulo-atencion">
      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-secondary-200">
        <h2 id="titulo-atencion" className="flex-1 text-base font-semibold text-secondary-900 font-sans">Requiere atención</h2>
        <Link to="/incidencias" className="text-sm font-semibold text-primary-700 hover:text-primary-800">Ver incidencias</Link>
      </div>

      {elementos.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-secondary-500">
          Nada urgente: no hay incidencias críticas ni mantenimientos atrasados.
        </p>
      ) : (
        <>
          {/* Móvil */}
          <ul className="lg:hidden divide-y divide-secondary-100">
            {elementos.map((e) => (
              <li key={e.clave}>
                <Link to={e.href} className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-50">
                  <span aria-hidden="true" className={clsx('w-1 self-stretch rounded-full', NIVELES[e.nivel].barra)} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-sm text-secondary-900 truncate">{e.titulo}</span>
                    <span className="block text-[13px] text-secondary-500 truncate">
                      {NIVELES[e.nivel].etiqueta} · {e.planta} · {textoAntiguedad(e.desde)}
                    </span>
                  </span>
                  <svg aria-hidden="true" className="w-4 h-4 text-secondary-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" /></svg>
                </Link>
              </li>
            ))}
          </ul>

          {/* Escritorio */}
          <table className="hidden lg:table w-full text-sm">
            <thead className="bg-secondary-50 text-xs text-secondary-500">
              <tr>
                <th scope="col" className="w-[14%] text-left font-semibold px-5 py-2.5">Prioridad</th>
                <th scope="col" className="text-left font-semibold px-3 py-2.5">Asunto</th>
                <th scope="col" className="w-[14%] text-left font-semibold px-3 py-2.5">Hace</th>
                <th scope="col" className="w-[12%] px-5 py-2.5"><span className="sr-only">Acción</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {elementos.map((e) => (
                <tr key={e.clave} className="hover:bg-secondary-50/60">
                  <td className="px-5 py-3">
                    <span className={clsx('inline-block rounded-md px-2 py-0.5 text-xs font-semibold', NIVELES[e.nivel].chip)}>
                      {NIVELES[e.nivel].etiqueta}
                    </span>
                  </td>
                  <th scope="row" className="text-left font-medium text-secondary-900 px-3 py-3">
                    <span className="block">{e.titulo}</span>
                    <span className="block text-[13px] font-normal text-secondary-500">{e.planta} · {detalle(e)}</span>
                  </th>
                  <td className="px-3 py-3 text-secondary-500">{textoAntiguedad(e.desde)}</td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={e.href}
                      aria-label={`Abrir ${e.titulo}`}
                      className="inline-flex items-center h-8 px-3 rounded-md border border-secondary-300 text-[13px] font-semibold text-secondary-700 hover:bg-secondary-50"
                    >
                      Abrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
