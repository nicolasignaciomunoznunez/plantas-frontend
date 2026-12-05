import { FILTROS_ESTADO_INCIDENCIA } from '../../domain/incidencias';

// Búsqueda, filtro por estado y contador de resultados
export default function FiltrosIncidencias({
  filtroBusqueda,
  filtroEstado,
  onCambiarBusqueda,
  onCambiarEstado,
  onLimpiar,
  hayFiltrosActivos,
  mostradas,
  total
}) {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border border-secondary-100">
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 flex-1 w-full">
          {/* Búsqueda */}
          <div className="relative flex-1 min-w-0">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 sm:h-5 sm:w-5 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Buscar incidencias..."
              aria-label="Buscar incidencias"
              value={filtroBusqueda}
              onChange={(e) => onCambiarBusqueda(e.target.value)}
              className="block w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 border border-secondary-200 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-secondary-50/50 transition-colors hover:border-secondary-300 text-sm sm:text-base"
            />
          </div>

          {/* Filtro por estado */}
          <div className="relative min-w-[140px] sm:min-w-[180px]">
            <select
              value={filtroEstado}
              aria-label="Filtrar por estado"
              onChange={(e) => onCambiarEstado(e.target.value)}
              className="appearance-none bg-white border border-secondary-200 rounded-lg sm:rounded-xl px-3 sm:px-4 py-2 sm:py-3 pr-8 sm:pr-10 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent hover:border-secondary-300 transition-colors w-full text-sm sm:text-base"
            >
              {FILTROS_ESTADO_INCIDENCIA.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-secondary-500">
              <svg className="h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Botón limpiar filtros */}
          {hayFiltrosActivos && (
            <button
              onClick={onLimpiar}
              className="px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 text-secondary-700 rounded-lg sm:rounded-xl font-medium hover:bg-secondary-50 transition-all duration-200 flex items-center gap-1 sm:gap-2 whitespace-nowrap justify-center text-sm sm:text-base"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="hidden xs:inline">Limpiar Filtros</span>
              <span className="xs:hidden">Limpiar</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-secondary-500 mt-3 lg:mt-0">
          <span className="hidden sm:inline">Mostrando</span>
          <span className="font-semibold text-secondary-700">{mostradas}</span>
          <span>de</span>
          <span className="font-semibold text-secondary-700">{total}</span>
          <span className="hidden xs:inline">incidencias</span>
          {hayFiltrosActivos && (
            <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
              Filtrado
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
