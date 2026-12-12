import EstadoVacio from '../ui/EstadoVacio';

// Mensajes dentro de la lista cuando la búsqueda no encuentra nada o no hay incidencias

export function SinResultadosIncidencias({ hayFiltrosActivos, onLimpiar }) {
  return (
    <EstadoVacio titulo="No hay incidencias con estos filtros" texto="Prueba con otra búsqueda u otro estado.">
      {hayFiltrosActivos && <button onClick={onLimpiar} className="btn-secondary">Limpiar filtros</button>}
    </EstadoVacio>
  );
}

export function SinIncidencias({ onNueva }) {
  return (
    <EstadoVacio titulo="No hay incidencias reportadas" texto="Cuando algo falle en una planta, repórtalo aquí.">
      <button onClick={onNueva} className="btn-primary">Reportar incidencia</button>
    </EstadoVacio>
  );
}
