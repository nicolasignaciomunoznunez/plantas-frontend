import PlantaAsignacion from './PlantaAsignacion';
import { filtrarPlantasPorId } from '../../../domain/asignaciones';

// Lista de infraestructuras con sus técnicos y clientes asignados
export default function VistaPorPlanta({ plantas, plantasCompletas, onAsignar, asignando, filtros }) {
  const plantasFiltradas = filtrarPlantasPorId(plantas, filtros.plantaId);

  if (plantasFiltradas.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 md:p-12 text-center shadow-soft border border-secondary-100">
        <div className="text-4xl md:text-6xl mb-4">🏭</div>
        <h3 className="text-lg md:text-xl font-semibold text-secondary-900 mb-2">
          No hay plantas disponibles
        </h3>
        <p className="text-secondary-600 text-sm md:text-base">
          No se encontraron plantas para mostrar con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl md:text-2xl font-heading font-bold text-secondary-900">🏭 Plantas del Sistema</h3>
      
      <div className="grid grid-cols-1 gap-4 md:gap-6">
        {plantasFiltradas.map(planta => (
          <PlantaAsignacion
            key={planta.id}
            planta={planta}
            plantaCompleta={plantasCompletas[planta.id]}
            onAsignar={onAsignar}
            asignando={asignando}
          />
        ))}
      </div>
    </div>
  );
}
