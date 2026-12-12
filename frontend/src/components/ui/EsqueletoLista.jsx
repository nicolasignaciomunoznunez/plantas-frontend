// Esqueleto de carga de una página con título y lista en tabla (incidencias, mantenimientos, reportes)
export default function EsqueletoLista({ etiqueta = 'Cargando' }) {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label={etiqueta}>
      <div className="space-y-2">
        <div className="h-7 bg-secondary-200 rounded-lg w-40" />
        <div className="h-4 bg-secondary-200 rounded-lg w-80 max-w-full" />
      </div>
      <div className="card overflow-hidden">
        <div className="h-12 border-b border-secondary-200" />
        <div className="h-16 border-b border-secondary-200" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-4 px-5 py-4 border-b border-secondary-100">
            <div className="h-4 bg-secondary-200 rounded w-12" />
            <div className="h-4 bg-secondary-200 rounded flex-1" />
            <div className="h-4 bg-secondary-200 rounded w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
