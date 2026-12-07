// components/administracion/AsignacionPlantas.jsx
import { useAsignacionPlantas } from '../../hooks/useAsignacionPlantas';
import FiltrosAsignacion from './asignacion/FiltrosAsignacion';
import EstadisticasAsignacion from './asignacion/EstadisticasAsignacion';
import VistaPorUsuario from './asignacion/VistaPorUsuario';
import VistaPorPlanta from './asignacion/VistaPorPlanta';

const avisar = (mensaje) => alert(mensaje);

export default function AsignacionPlantas() {
  const a = useAsignacionPlantas({ avisar });

  if (a.loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-secondary-600 font-medium">Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl lg:text-4xl font-heading font-bold text-secondary-900">
          Asignación de Infraestructura
        </h2>
        <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
          Gestiona las asignaciones de infraestructuras entre técnicos y clientes del sistema
        </p>
      </div>

      <FiltrosAsignacion
        filtros={a.filtros}
        onCambiarFiltros={a.setFiltros}
        plantas={a.plantas}
        onActualizar={a.cargarDatos}
      />

      <EstadisticasAsignacion plantas={a.plantas} usuarios={a.usuarios} />

      {a.filtros.vista === 'por-usuario' ? (
        <VistaPorUsuario
          usuarios={a.usuariosFiltrados}
          plantas={a.plantas}
          onAsignar={a.asignarPlantaUsuario}
          asignando={a.asignando}
          obtenerPlantasAsignadas={a.obtenerPlantasAsignadas}
          filtros={a.filtros}
        />
      ) : (
        <VistaPorPlanta
          plantas={a.plantas}
          plantasCompletas={a.plantasCompletas}
          onAsignar={a.asignarPlantaUsuario}
          asignando={a.asignando}
          filtros={a.filtros}
        />
      )}
    </div>
  );
}
