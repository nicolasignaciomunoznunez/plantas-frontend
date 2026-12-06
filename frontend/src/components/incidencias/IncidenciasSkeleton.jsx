// Esqueleto de carga de la página de incidencias
export default function IncidenciasSkeleton() {
  return (
    <div className="w-full">
      <div className="animate-pulse space-y-4 sm:space-y-6">
        {/* Header skeleton */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-6 sm:h-8 bg-secondary-200 rounded w-1/3 sm:w-64 mb-2"></div>
            <div className="h-4 bg-secondary-200 rounded w-1/2 sm:w-96"></div>
          </div>
          <div className="h-10 bg-secondary-200 rounded w-full lg:w-40"></div>
        </div>

        {/* Stats skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm">
              <div className="h-4 bg-secondary-200 rounded w-1/2 mb-3 sm:mb-4"></div>
              <div className="h-6 sm:h-8 bg-secondary-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-secondary-200 rounded w-full"></div>
            </div>
          ))}
        </div>

        {/* Filters skeleton */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm">
          <div className="h-10 sm:h-12 bg-secondary-200 rounded"></div>
        </div>

        {/* Content skeleton */}
        <div className="space-y-3 sm:space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm h-24 sm:h-32"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
