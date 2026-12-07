// Título de la página y acciones: actualizar, exportar y programar
export default function EncabezadoMantenimiento({ refreshing, puedeExportar, puedeGestionar, onRefrescar, onExportar, onNuevo }) {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
      <div className="space-y-2 flex-1">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-secondary-900 to-secondary-700 bg-clip-text text-transparent">
            Gestión de Mantenimiento
          </h1>
          {refreshing && (
            <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          )}
        </div>
        <p className="text-secondary-500 flex items-center gap-2">
          <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></span>
          Programa y supervisa los mantenimientos de tu sistema
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
        <button
          onClick={onRefrescar}
          disabled={refreshing}
          className="px-4 py-3 border border-secondary-300 rounded-xl font-medium text-secondary-700 hover:bg-secondary-50 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg 
            className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Actualizar
        </button>

        <button
          onClick={onExportar}
          disabled={!puedeExportar}
          className="px-4 py-3 border border-success-300 text-success-700 rounded-xl font-medium hover:bg-success-50 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Exportar
        </button>

        {puedeGestionar && (
          <button
            onClick={onNuevo}
            className="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white px-6 py-3 rounded-xl font-medium shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-2 group"
          >
            <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Programar Mantenimiento
          </button>
        )}
      </div>
    </div>
  );
}
