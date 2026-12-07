// Esqueleto de carga de la página de mantenimientos
export default function MantenimientoSkeleton() {
  return (
    <div className="w-full">
      <div className="animate-pulse space-y-6">
        {/* Header skeleton */}
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 bg-secondary-200 rounded w-64 mb-2"></div>
            <div className="h-4 bg-secondary-200 rounded w-96"></div>
          </div>
          <div className="h-10 bg-secondary-200 rounded w-48"></div>
        </div>

        {/* Stats skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
              <div className="h-4 bg-secondary-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-secondary-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-secondary-200 rounded w-full"></div>
            </div>
          ))}
        </div>

        {/* Filters skeleton */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="h-12 bg-secondary-200 rounded"></div>
        </div>

        {/* Content skeleton */}
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm h-32"></div>
          ))}
        </div>
      </div>
    </div>
  );
}
