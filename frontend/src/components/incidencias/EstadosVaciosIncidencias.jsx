// Mensajes cuando la búsqueda no encuentra nada o no hay incidencias

export function SinResultadosIncidencias({ hayFiltrosActivos, onLimpiar }) {
  return (
    <div className="text-center py-12 sm:py-16 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-secondary-100">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-secondary-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
        <svg className="w-8 h-8 sm:w-10 sm:h-10 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-secondary-900 mb-2">No se encontraron incidencias</h3>
      <p className="text-secondary-500 max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
        {hayFiltrosActivos 
          ? 'Intenta ajustar los filtros de búsqueda o limpiar los filtros activos.'
          : 'No hay incidencias que coincidan con los criterios actuales.'
        }
      </p>
      {hayFiltrosActivos && (
        <button
          onClick={onLimpiar}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium transition-colors text-sm sm:text-base"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}

export function SinIncidencias({ onNueva }) {
  return (
    <div className="text-center py-12 sm:py-16 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-secondary-100">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-success-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
        <svg className="w-8 h-8 sm:w-10 sm:h-10 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-secondary-900 mb-2">¡No hay incidencias reportadas!</h3>
      <p className="text-secondary-500 max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
        Todas las infraestructuras están funcionando correctamente. Puedes reportar una nueva incidencia cuando sea necesario.
      </p>
      <button
        onClick={onNueva}
        className="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium transition-colors text-sm sm:text-base"
      >
        Reportar Primera Incidencia
      </button>
    </div>
  );
}
