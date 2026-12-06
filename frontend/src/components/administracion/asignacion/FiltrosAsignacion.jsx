// Filtros: tipo de usuario, infraestructura, vista y botón para recargar
export default function FiltrosAsignacion({ filtros, onCambiarFiltros, plantas, onActualizar }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-secondary-100">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        <div className="space-y-2">
          <label htmlFor="asignacion-filtro-tipo" className="block text-sm font-semibold text-secondary-700">
            Tipo de Usuario
          </label>
          <select
            id="asignacion-filtro-tipo"
            value={filtros.rol}
            onChange={(e) => onCambiarFiltros({...filtros, rol: e.target.value})}
            className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
          >
            <option value="tecnico">👨‍🔧 Técnicos</option>
            <option value="cliente">👥 Clientes</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="asignacion-filtro-planta" className="block text-sm font-semibold text-secondary-700">
            Filtrar Infraestructura
          </label>
          <select
            id="asignacion-filtro-planta"
            value={filtros.plantaId}
            onChange={(e) => onCambiarFiltros({...filtros, plantaId: e.target.value})}
            className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
          >
            <option value="">🌿 Todas las infraestructuras</option>
            {plantas.map(planta => (
              <option key={planta.id} value={planta.id}>
                {planta.nombre} - {planta.ubicacion}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="asignacion-vista" className="block text-sm font-semibold text-secondary-700">
            Vista
          </label>
          <select
            id="asignacion-vista"
            value={filtros.vista}
            onChange={(e) => onCambiarFiltros({...filtros, vista: e.target.value})}
            className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
          >
            <option value="por-usuario">👤 Por Usuario</option>
            <option value="por-planta">🏭 Por infraestructura</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={onActualizar}
            className="w-full bg-secondary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-secondary-700 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-sm md:text-base"
          >
            <span>🔄</span>
            Actualizar
          </button>
        </div>
      </div>
    </div>
  );
}
