// Título de la página y acciones: actualizar, exportar y reportar
export default function EncabezadoIncidencias({ refreshing, puedeExportar, onRefrescar, onExportar, onNueva }) {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 sm:gap-4 bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border border-secondary-100">
      <div className="space-y-1 sm:space-y-2 flex-1 min-w-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-secondary-900 to-secondary-700 bg-clip-text text-transparent truncate">
            Gestión de Incidencias
          </h1>
          {refreshing && (
            <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-error-600 border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
          )}
        </div>
        <p className="text-secondary-500 flex items-center gap-2 text-sm sm:text-base">
          <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse flex-shrink-0"></span>
          Monitorea y gestiona los problemas reportados en las infraestructuras
        </p>
      </div>

      <div className="flex flex-col xs:flex-row gap-2 sm:gap-3 w-full lg:w-auto mt-3 lg:mt-0">
        <button
          onClick={onRefrescar}
          disabled={refreshing}
          className="px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl font-medium text-secondary-700 hover:bg-secondary-50 transition-all duration-200 flex items-center gap-1 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed justify-center text-sm sm:text-base flex-1 xs:flex-none"
        >
          <svg 
            className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? 'animate-spin' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden xs:inline">Actualizar</span>
          <span className="xs:hidden">Refrescar</span>
        </button>

        <button
          onClick={onExportar}
          disabled={!puedeExportar}
          className="px-3 sm:px-4 py-2 sm:py-3 border border-success-300 text-success-700 rounded-lg sm:rounded-xl font-medium hover:bg-success-50 transition-all duration-200 flex items-center gap-1 sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed justify-center text-sm sm:text-base flex-1 xs:flex-none"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="hidden xs:inline">Exportar</span>
          <span className="xs:hidden">Exportar</span>
        </button>

        <button
          onClick={onNueva}
          className="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-medium shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1 sm:gap-2 justify-center text-sm sm:text-base flex-1 xs:flex-none"
        >
          <svg className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="hidden xs:inline">Reportar Incidencia</span>
          <span className="xs:hidden">Nueva</span>
        </button>
      </div>
    </div>
  );
}
