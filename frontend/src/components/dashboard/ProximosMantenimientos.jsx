import { Link } from 'react-router-dom';

const TIPO = { preventivo: 'Preventivo', correctivo: 'Correctivo', predictivo: 'Predictivo' };

const mes = (f) => f.toLocaleDateString('es-CL', { month: 'short' }).replace('.', '');
const dia = (f) => f.getDate();

// Los próximos mantenimientos programados, con la fecha destacada
export default function ProximosMantenimientos({ mantenimientos }) {
  return (
    <section className="card overflow-hidden" aria-labelledby="titulo-proximos">
      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-secondary-200">
        <h2 id="titulo-proximos" className="flex-1 text-base font-semibold text-secondary-900 font-sans">Próximos mantenimientos</h2>
        <Link to="/mantenimientos" className="text-sm font-semibold text-primary-700 hover:text-primary-800">Ver todos</Link>
      </div>
      {mantenimientos.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-secondary-500">No hay mantenimientos programados.</p>
      ) : (
        <ul className="divide-y divide-secondary-100">
          {mantenimientos.map((m) => (
            <li key={m.id} className="flex items-center gap-3.5 px-4 sm:px-5 py-3">
              <span className="w-11 flex-shrink-0 rounded-lg border border-secondary-200 py-1 text-center leading-tight">
                <span className="block text-[11px] uppercase text-secondary-500">{mes(m.fecha)}</span>
                <span className="block font-bold text-secondary-900">{dia(m.fecha)}</span>
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-secondary-900 truncate">{m.descripcion || `Mantenimiento ${m.tipo || ''}`}</span>
                <span className="block text-[13px] text-secondary-500 truncate">
                  {m.planta} · {TIPO[m.tipo] || 'Mantenimiento'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
