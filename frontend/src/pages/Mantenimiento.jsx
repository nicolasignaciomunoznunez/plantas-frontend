import { useGestionMantenimientos } from '../hooks/useGestionMantenimientos';
import { mantenimientosParaExportar } from '../domain/mantenimientos';
import { descargarCSV, fechaParaArchivo } from '../utils/descargarArchivo';
import { filasACSV } from '../domain/csv';
import TarjetasMetricasMantenimiento from '../components/mantenimiento/TarjetasMetricasMantenimiento';
import ModalMantenimiento from '../components/mantenimiento/ModalMantenimiento';
import ListaMantenimientosPrincipal from '../components/mantenimiento/ListaMantenimientosPrincipal';
import MantenimientoSkeleton from '../components/mantenimiento/MantenimientoSkeleton';
import EncabezadoMantenimiento from '../components/mantenimiento/EncabezadoMantenimiento';
import ErrorMantenimientos from '../components/mantenimiento/ErrorMantenimientos';
import FiltrosMantenimiento from '../components/mantenimiento/FiltrosMantenimiento';
import SinMantenimientos from '../components/mantenimiento/SinMantenimientos';

export default function Mantenimiento() {
  const g = useGestionMantenimientos();
  const { mantenimientos, mantenimientosFiltrados, mantenimientosEnriquecidos, loading, user } = g;

  const exportar = () => {
    descargarCSV(filasACSV(mantenimientosParaExportar(mantenimientosEnriquecidos)), `mantenimientos-${fechaParaArchivo()}.csv`);
  };

  if (loading && mantenimientos.length === 0) {
    return <MantenimientoSkeleton />;
  }

  return (
    <div className="space-y-6">
      <EncabezadoMantenimiento
        refreshing={g.refreshing}
        puedeExportar={mantenimientosEnriquecidos.length > 0}
        puedeGestionar={g.puedeGestionar}
        onRefrescar={g.refrescar}
        onExportar={exportar}
        onNuevo={g.abrirNuevo}
      />

      {g.error && <ErrorMantenimientos error={g.error} onReintentar={g.refrescar} />}

      <TarjetasMetricasMantenimiento metricas={g.metricas} onMetricaClick={g.filtrarPorMetrica} />

      <FiltrosMantenimiento
        filtros={g.filtros}
        onCambiarFiltro={g.cambiarFiltro}
        onLimpiar={g.limpiarFiltros}
        plantas={g.plantas}
        hayFiltrosActivos={g.hayFiltrosActivos}
        mostrados={mantenimientosFiltrados.length}
        total={mantenimientos.length}
      />

      {mantenimientosFiltrados.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-secondary-100 overflow-hidden">
          <ListaMantenimientosPrincipal
            mantenimientos={mantenimientosEnriquecidos}
            onEditarMantenimiento={g.abrirEdicion}
            onIniciarMantenimiento={g.iniciar}
            onCompletarMantenimiento={g.abrirEdicion}
            loading={loading}
            puedeGestionar={g.puedeGestionar}
          />
        </div>
      ) : (
        <SinMantenimientos
          sinMantenimientos={mantenimientos.length === 0}
          hayFiltrosActivos={g.hayFiltrosActivos}
          puedeGestionar={g.puedeGestionar}
          onLimpiar={g.limpiarFiltros}
          onNuevo={g.abrirNuevo}
        />
      )}

      <ModalMantenimiento
        isOpen={g.modalAbierto}
        onClose={g.cerrarModal}
        mantenimiento={g.mantenimientoEditando}
        modoCompletar={g.mantenimientoEditando?.estado === 'en_progreso'}
        onMantenimientoGuardado={g.alGuardar}
      />

      {/* Información de depuración (solo en desarrollo) */}
      {import.meta.env.DEV && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
          <h3 className="font-medium text-primary-800 text-sm mb-2">Debug Info:</h3>
          <div className="text-xs text-primary-700 space-y-1">
            <p>Mantenimientos: {mantenimientos.length} | Filtrados: {mantenimientosFiltrados.length}</p>
            <p>Infraestructuras: {g.plantas.length} | Usuario: {user?.nombre} ({user?.rol})</p>
            <p>Filtros activos: {JSON.stringify(g.filtros)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
