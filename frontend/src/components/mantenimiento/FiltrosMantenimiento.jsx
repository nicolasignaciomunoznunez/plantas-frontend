import PestanasFiltro from '../ui/PestanasFiltro';
import Buscador from '../ui/Buscador';
import { FILTROS_TIPO_MANTENIMIENTO } from '../../domain/mantenimientos';

// Pestañas por estado, búsqueda, tipo y planta, arriba de la tabla
export default function FiltrosMantenimiento({ filtros, metricas, onCambiarFiltro, onLimpiar, plantas, hayFiltrosActivos, mostrados, total }) {
  const pestanas = [
    { valor: 'todos', etiqueta: 'Todos', conteo: metricas.total },
    { valor: 'pendiente', etiqueta: 'Pendientes', conteo: metricas.pendientes },
    { valor: 'en_progreso', etiqueta: 'En progreso', conteo: metricas.enProgreso },
    { valor: 'completado', etiqueta: 'Completados', conteo: metricas.completados },
  ];

  return (
    <>
      <PestanasFiltro pestanas={pestanas} valor={filtros.estado} onCambiar={(v) => onCambiarFiltro('estado', v)} />
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
        <Buscador
          className="flex-1 lg:max-w-sm"
          valor={filtros.busqueda}
          onCambiar={(v) => onCambiarFiltro('busqueda', v)}
          placeholder="Buscar por tarea o planta"
          etiqueta="Buscar mantenimientos"
        />
        <div className="grid grid-cols-2 gap-3 lg:flex">
          <select
            aria-label="Filtrar por tipo"
            value={filtros.tipo}
            onChange={(e) => onCambiarFiltro('tipo', e.target.value)}
            className="input lg:w-44"
          >
            {FILTROS_TIPO_MANTENIMIENTO.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select
            aria-label="Filtrar por planta"
            value={filtros.planta}
            onChange={(e) => onCambiarFiltro('planta', e.target.value)}
            className="input lg:w-48"
          >
            <option value="todas">Todas las plantas</option>
            {plantas.map((planta) => (
              <option key={planta.id} value={planta.id}>{planta.nombre}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3 text-sm text-secondary-500 lg:ml-auto">
          <span>{mostrados === total ? `${total} mantenimientos` : `${mostrados} de ${total}`}</span>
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
