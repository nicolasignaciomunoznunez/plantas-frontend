// Mensajes dentro de la lista cuando la búsqueda no encuentra nada o no hay incidencias

export function SinResultadosIncidencias({ hayFiltrosActivos, onLimpiar }) {
  return (
    <div className="px-5 py-12 text-center">
      <h2 className="text-base font-semibold text-secondary-900 font-sans">No hay incidencias con estos filtros</h2>
      <p className="mt-1 text-sm text-secondary-500">Prueba con otra búsqueda u otro estado.</p>
      {hayFiltrosActivos && (
        <button onClick={onLimpiar} className="btn-secondary mt-4">Limpiar filtros</button>
      )}
    </div>
  );
}

export function SinIncidencias({ onNueva }) {
  return (
    <div className="px-5 py-12 text-center">
      <h2 className="text-base font-semibold text-secondary-900 font-sans">No hay incidencias reportadas</h2>
      <p className="mt-1 text-sm text-secondary-500">Cuando algo falle en una planta, repórtalo aquí.</p>
      <button onClick={onNueva} className="btn-primary mt-4">Reportar incidencia</button>
    </div>
  );
}
