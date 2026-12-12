import EstadoVacio from '../ui/EstadoVacio';

// Estado vacío: no hay mantenimientos o los filtros no encuentran nada
export default function SinMantenimientos({ sinMantenimientos, hayFiltrosActivos, puedeGestionar, onLimpiar, onNuevo }) {
  if (sinMantenimientos) {
    return (
      <EstadoVacio titulo="No hay mantenimientos programados" texto="Programa el primero para que el equipo lo vea en su agenda.">
        {puedeGestionar && <button onClick={onNuevo} className="btn-primary">Programar mantenimiento</button>}
      </EstadoVacio>
    );
  }
  return (
    <EstadoVacio titulo="No hay mantenimientos con estos filtros" texto="Prueba con otra búsqueda, tipo o planta.">
      {hayFiltrosActivos && <button onClick={onLimpiar} className="btn-secondary">Limpiar filtros</button>}
    </EstadoVacio>
  );
}
