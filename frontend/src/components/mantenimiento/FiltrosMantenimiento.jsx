import { FILTROS_ESTADO_MANTENIMIENTO, FILTROS_TIPO_MANTENIMIENTO } from '../../domain/mantenimientos';

// Búsqueda y filtros por estado, tipo e infraestructura
export default function FiltrosMantenimiento({ filtros, onCambiarFiltro, onLimpiar, plantas, hayFiltrosActivos, mostrados, total }) {
  const handleChange = (e) => onCambiarFiltro(e.target.name, e.target.value);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-secondary-100">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
        <h2 className="text-lg font-semibold text-secondary-900">Filtros y Búsqueda</h2>

        <div className="flex items-center gap-3 text-sm text-secondary-500">
          <span>Mostrando</span>
          <span className="font-semibold text-secondary-700">{mostrados}</span>
          <span>de</span>
          <span className="font-semibold text-secondary-700">{total}</span>
          <span>mantenimientos</span>
          {hayFiltrosActivos && (
            <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
              Filtrado
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Búsqueda */}
        <div className="lg:col-span-2">
          <label htmlFor="mantenimientos-busqueda" className="block text-sm font-medium text-secondary-700 mb-2">
            Buscar mantenimientos
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              id="mantenimientos-busqueda"
              type="text"
              name="busqueda"
              value={filtros.busqueda}
              onChange={handleChange}
              placeholder="Buscar por descripción, infraestructura, tipo..."
              className="block w-full pl-10 pr-4 py-2.5 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-secondary-50/50 transition-colors hover:border-secondary-400"
            />
          </div>
        </div>

        {/* Filtro Estado */}
        <div>
          <label htmlFor="mantenimientos-filtro-estado" className="block text-sm font-medium text-secondary-700 mb-2">
            Estado
          </label>
          <select
            id="mantenimientos-filtro-estado"
            name="estado"
            value={filtros.estado}
            onChange={handleChange}
            className="w-full px-3 py-2.5 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors hover:border-secondary-400"
          >
            {FILTROS_ESTADO_MANTENIMIENTO.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Filtro Tipo */}
        <div>
          <label htmlFor="mantenimientos-filtro-tipo" className="block text-sm font-medium text-secondary-700 mb-2">
            Tipo
          </label>
          <select
            id="mantenimientos-filtro-tipo"
            name="tipo"
            value={filtros.tipo}
            onChange={handleChange}
            className="w-full px-3 py-2.5 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors hover:border-secondary-400"
          >
            {FILTROS_TIPO_MANTENIMIENTO.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Filtro Planta */}
        <div>
          <label htmlFor="mantenimientos-filtro-planta" className="block text-sm font-medium text-secondary-700 mb-2">
            Infraestructura
          </label>
          <select
            id="mantenimientos-filtro-planta"
            name="planta"
            value={filtros.planta}
            onChange={handleChange}
            className="w-full px-3 py-2.5 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors hover:border-secondary-400"
          >
            <option value="todas">Todas las infraestructuras</option>
            {plantas.map((planta) => (
              <option key={planta.id} value={planta.id}>
                {planta.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Botón limpiar filtros */}
      {hayFiltrosActivos && (
        <div className="flex justify-end mt-4">
          <button
            onClick={onLimpiar}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-2 transition-colors px-3 py-1 hover:bg-primary-50 rounded-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
