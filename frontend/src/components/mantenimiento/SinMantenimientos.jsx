// Estado vacío: no hay mantenimientos o los filtros no encuentran nada
export default function SinMantenimientos({ sinMantenimientos, hayFiltrosActivos, puedeGestionar, onLimpiar, onNuevo }) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-secondary-100">
      <div className="w-20 h-20 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg className="w-10 h-10 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-secondary-900 mb-2">
        {sinMantenimientos ? 'No hay mantenimientos' : 'No se encontraron resultados'}
      </h3>
      <p className="text-secondary-500 max-w-md mx-auto mb-6">
        {sinMantenimientos 
          ? 'Comienza programando el primer mantenimiento para tu infraestructura.'
          : 'Intenta ajustar los filtros de búsqueda o limpiar los filtros activos.'
        }
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {hayFiltrosActivos && (
          <button
            onClick={onLimpiar}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            Limpiar filtros
          </button>
        )}
        {puedeGestionar && (
          <button
            onClick={onNuevo}
            className="border border-secondary-300 hover:bg-secondary-50 text-secondary-700 px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            Programar Mantenimiento
          </button>
        )}
      </div>
    </div>
  );
}
