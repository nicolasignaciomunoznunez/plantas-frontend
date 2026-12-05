import UsuarioAsignacion from './UsuarioAsignacion';

// Lista de técnicos o clientes, cada uno con su panel de asignación
export default function VistaPorUsuario({ usuarios, plantas, onAsignar, asignando, obtenerPlantasAsignadas, filtros }) {
  if (usuarios.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 md:p-12 text-center shadow-soft border border-secondary-100">
        <div className="text-4xl md:text-6xl mb-4">👥</div>
        <h3 className="text-lg md:text-xl font-semibold text-secondary-900 mb-2">
          No hay {filtros.rol === 'tecnico' ? 'técnicos' : 'clientes'} disponibles
        </h3>
        <p className="text-secondary-600 text-sm md:text-base">
          No se encontraron {filtros.rol === 'tecnico' ? 'técnicos' : 'clientes'} para mostrar con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl md:text-2xl font-heading font-bold text-secondary-900">
        {filtros.rol === 'tecnico' ? '👨‍🔧 Técnicos' : '👥 Clientes'} del Sistema
      </h3>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
        {usuarios.map(usuario => (
          <UsuarioAsignacion
            key={usuario.id}
            usuario={usuario}
            plantas={plantas}
            onAsignar={onAsignar}
            asignando={asignando}
            obtenerPlantasAsignadas={obtenerPlantasAsignadas}
          />
        ))}
      </div>
    </div>
  );
}
