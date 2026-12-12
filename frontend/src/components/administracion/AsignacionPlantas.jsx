import { useState } from 'react';
import { useAsignacionPlantas } from '../../hooks/useAsignacionPlantas';
import FiltrosAsignacion from './asignacion/FiltrosAsignacion';
import EstadisticasAsignacion from './asignacion/EstadisticasAsignacion';
import VistaPorUsuario from './asignacion/VistaPorUsuario';
import VistaPorPlanta from './asignacion/VistaPorPlanta';
import Alerta from '../ui/Alerta';

export default function AsignacionPlantas() {
  const [aviso, setAviso] = useState(null);
  const a = useAsignacionPlantas({ avisar: setAviso });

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
    <div className="space-y-5">
      {aviso && (
        <Alerta
          tipo={aviso.tipo}
          titulo={aviso.tipo === 'exito' ? 'Listo' : 'No se pudo completar'}
          detalle={aviso.texto}
          onCerrar={() => setAviso(null)}
        />
      )}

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
