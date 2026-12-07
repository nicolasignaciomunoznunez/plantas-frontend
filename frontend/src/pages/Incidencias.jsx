import { useGestionIncidencias } from '../hooks/useGestionIncidencias';
import { incidenciasParaExportar } from '../domain/incidencias';
import { filasACSV } from '../domain/csv';
import { descargarCSV, fechaParaArchivo } from '../utils/descargarArchivo';
import ModalIncidencia from '../components/incidencias/ModalIncidencia';
import ListaIncidencias from '../components/incidencias/ListaIncidencias';
import IncidenciasSkeleton from '../components/incidencias/IncidenciasSkeleton';
import EncabezadoIncidencias from '../components/incidencias/EncabezadoIncidencias';
import EstadisticasIncidencias from '../components/incidencias/EstadisticasIncidencias';
import FiltrosIncidencias from '../components/incidencias/FiltrosIncidencias';
import { SinResultadosIncidencias, SinIncidencias } from '../components/incidencias/EstadosVaciosIncidencias';
import Alerta from '../components/ui/Alerta';

export default function Incidencias() {
  const g = useGestionIncidencias();
  const { incidencias, incidenciasFiltradas, loading, user } = g;

  const exportar = () => {
    if (incidenciasFiltradas.length === 0) return;
    descargarCSV(filasACSV(incidenciasParaExportar(incidenciasFiltradas)), `incidencias-${fechaParaArchivo()}.csv`);
    g.setSuccessMessage(`Exportadas ${incidenciasFiltradas.length} incidencias correctamente`);
  };

  if (loading && incidencias.length === 0) {
    return <IncidenciasSkeleton />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <EncabezadoIncidencias
        refreshing={g.refreshing}
        puedeExportar={incidenciasFiltradas.length > 0}
        onRefrescar={g.refrescar}
        onExportar={exportar}
        onNueva={g.abrirNueva}
      />

      {g.error && (
        <Alerta tipo="error" titulo="Error al cargar incidencias" detalle={g.error} onCerrar={() => g.limpiarError()} />
      )}

      {g.successMessage && (
        <Alerta tipo="exito" titulo="¡Éxito!" detalle={g.successMessage} onCerrar={() => g.setSuccessMessage('')} />
      )}

      <EstadisticasIncidencias estadisticas={g.estadisticas} onFiltrarEstado={g.setFiltroEstado} />

      <FiltrosIncidencias
        filtroBusqueda={g.filtroBusqueda}
        filtroEstado={g.filtroEstado}
        onCambiarBusqueda={g.setFiltroBusqueda}
        onCambiarEstado={g.setFiltroEstado}
        onLimpiar={g.limpiarFiltros}
        hayFiltrosActivos={g.hayFiltrosActivos}
        mostradas={incidenciasFiltradas.length}
        total={incidencias.length}
      />

      <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-secondary-100 overflow-hidden">
        <ListaIncidencias
          incidencias={incidenciasFiltradas}
          onEditarIncidencia={g.abrirEdicion}
          onCompletarIncidencia={g.abrirCompletar}
          onCambiarEstado={g.cambiarEstado}
          loading={loading && incidencias.length > 0}
          puedeGestionar={g.puedeGestionar}
        />
      </div>

      {incidenciasFiltradas.length === 0 && incidencias.length > 0 && (
        <SinResultadosIncidencias hayFiltrosActivos={g.hayFiltrosActivos} onLimpiar={g.limpiarFiltros} />
      )}

      {incidencias.length === 0 && !loading && <SinIncidencias onNueva={g.abrirNueva} />}

      <ModalIncidencia
        isOpen={g.showModal}
        onClose={g.cerrarModal}
        incidencia={g.incidenciaEditando}
        modoCompletar={g.modoCompletar}
        onIncidenciaGuardada={g.alGuardar}
      />

      {/* Información de depuración (solo en desarrollo) */}
      {import.meta.env.DEV && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-3 sm:p-4">
          <h3 className="font-medium text-primary-800 text-sm mb-2">Debug Info:</h3>
          <div className="text-xs text-primary-700 space-y-1">
            <p>Incidencias: {incidenciasFiltradas.length} filtradas de {incidencias.length} totales</p>
            <p>Usuario: {user?.nombre} ({user?.rol})</p>
            <p>Filtros: estado="{g.filtroEstado}", búsqueda="{g.filtroBusqueda}"</p>
            <p>Puede gestionar: {g.puedeGestionar ? 'Sí' : 'No'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
