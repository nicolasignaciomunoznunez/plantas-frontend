import PestanasFiltro from '../ui/PestanasFiltro';
import Buscador from '../ui/Buscador';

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
  const pestanas = [
    { valor: 'todos', etiqueta: 'Todas', conteo: estadisticas.total },
    { valor: 'pendiente', etiqueta: 'Pendientes', conteo: estadisticas.pendientes },
    { valor: 'en_progreso', etiqueta: 'En progreso', conteo: estadisticas.enProgreso },
    { valor: 'resuelto', etiqueta: 'Resueltas', conteo: estadisticas.resueltas },
  ];
  return (
    <>
      <PestanasFiltro pestanas={pestanas} valor={filtroEstado} onCambiar={onCambiarEstado} />
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
        <Buscador
          className="flex-1 max-w-md"
          valor={filtroBusqueda}
          onCambiar={onCambiarBusqueda}
          placeholder="Buscar por asunto, planta o prioridad"
          etiqueta="Buscar incidencias"
        />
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
