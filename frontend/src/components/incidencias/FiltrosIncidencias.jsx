import { clsx } from 'clsx';

const PESTANAS = [
  { valor: 'todos', etiqueta: 'Todas', conteo: 'total' },
  { valor: 'pendiente', etiqueta: 'Pendientes', conteo: 'pendientes' },
  { valor: 'en_progreso', etiqueta: 'En progreso', conteo: 'enProgreso' },
  { valor: 'resuelto', etiqueta: 'Resueltas', conteo: 'resueltas' },
];

// Pestañas por estado (con su conteo) y búsqueda, arriba de la lista
export default function FiltrosIncidencias({
  estadisticas,
  filtroEstado,
  filtroBusqueda,
  onCambiarEstado,
  onCambiarBusqueda,
  onLimpiar,
  hayFiltrosActivos,
  mostradas,
  total,
}) {
  return (
    <>
      <div role="group" aria-label="Filtrar por estado" className="flex gap-5 overflow-x-auto px-4 sm:px-5 border-b border-secondary-200">
        {PESTANAS.map((p) => {
          const activa = filtroEstado === p.valor;
          return (
            <button
              key={p.valor}
              type="button"
              aria-pressed={activa}
              onClick={() => onCambiarEstado(p.valor)}
              className={clsx(
                'flex items-center gap-1.5 whitespace-nowrap py-3 -mb-px border-b-2 text-sm font-semibold',
                activa ? 'border-primary-600 text-primary-700' : 'border-transparent text-secondary-600 hover:text-secondary-900'
              )}
            >
              {p.etiqueta}
              <span className={clsx('rounded-full px-1.5 text-xs tabular-nums', activa ? 'bg-primary-100' : 'bg-secondary-100')}>
                {estadisticas[p.conteo]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
        <div className="relative flex-1 max-w-md">
          <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5-5m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por asunto, planta o prioridad"
            aria-label="Buscar incidencias"
            value={filtroBusqueda}
            onChange={(e) => onCambiarBusqueda(e.target.value)}
            className="input pl-9"
          />
        </div>
        <div className="flex items-center gap-3 text-sm text-secondary-500">
          <span>
            {mostradas === total ? `${total} incidencias` : `${mostradas} de ${total} incidencias`}
          </span>
          {hayFiltrosActivos && (
            <button type="button" onClick={onLimpiar} className="font-semibold text-primary-700 hover:text-primary-800">
              Limpiar filtros
            </button>
          )}
        </div>
      </div>
    </>
  );
}
