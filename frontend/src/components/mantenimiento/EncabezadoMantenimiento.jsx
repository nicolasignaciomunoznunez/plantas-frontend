import EncabezadoPagina from '../ui/EncabezadoPagina';

// Título de la página y acciones: actualizar, exportar y programar
export default function EncabezadoMantenimiento({ refreshing, puedeExportar, puedeGestionar, onRefrescar, onExportar, onNuevo }) {
  return (
    <EncabezadoPagina
      titulo="Mantenimientos"
      descripcion="Programa y sigue los mantenimientos de tus plantas"
      acciones={
        <>
          <button onClick={onRefrescar} disabled={refreshing} className="btn-secondary" aria-label="Actualizar lista">
            <svg aria-hidden="true" className={refreshing ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.6m14.8 2A8 8 0 0 0 4.6 9M4.6 9H9m11 11v-5h-.6m0 0a8 8 0 0 1-15.3-2m15.3 2H15" />
            </svg>
            <span className="lg:hidden">Actualizar</span>
          </button>
          <button onClick={onExportar} disabled={!puedeExportar} className="btn-secondary">Exportar</button>
          {puedeGestionar && (
            <button onClick={onNuevo} className="btn-primary">+ Programar</button>
          )}
        </>
      }
    />
  );
}
