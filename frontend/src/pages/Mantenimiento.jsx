import { useMemo, useState } from 'react';
import { useGestionMantenimientos } from '../hooks/useGestionMantenimientos';
import { mantenimientosParaExportar, ordenarMantenimientos, contarAtrasados } from '../domain/mantenimientos';
import { descargarCSV, fechaParaArchivo } from '../utils/descargarArchivo';
import { filasACSV } from '../domain/csv';
import TarjetasMetricasMantenimiento from '../components/mantenimiento/TarjetasMetricasMantenimiento';
import ModalMantenimiento from '../components/mantenimiento/ModalMantenimiento';
import TablaMantenimientos from '../components/mantenimiento/TablaMantenimientos';
import ModalChecklist from '../components/mantenimiento/ModalChecklist';
import EsqueletoLista from '../components/ui/EsqueletoLista';
import EncabezadoMantenimiento from '../components/mantenimiento/EncabezadoMantenimiento';
import ErrorMantenimientos from '../components/mantenimiento/ErrorMantenimientos';
import FiltrosMantenimiento from '../components/mantenimiento/FiltrosMantenimiento';
import SinMantenimientos from '../components/mantenimiento/SinMantenimientos';

export default function Mantenimiento() {
  const g = useGestionMantenimientos();
  const { mantenimientos, mantenimientosFiltrados, mantenimientosEnriquecidos, loading } = g;
  const [checklistDe, setChecklistDe] = useState(null);
  const ordenados = useMemo(() => ordenarMantenimientos(mantenimientosEnriquecidos), [mantenimientosEnriquecidos]);
  const atrasados = useMemo(() => contarAtrasados(mantenimientos), [mantenimientos]);

  const exportar = () => {
    descargarCSV(filasACSV(mantenimientosParaExportar(mantenimientosEnriquecidos)), `mantenimientos-${fechaParaArchivo()}.csv`);
  };

  if (loading && mantenimientos.length === 0) {
    return <EsqueletoLista etiqueta="Cargando mantenimientos" />;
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

      <TarjetasMetricasMantenimiento metricas={g.metricas} atrasados={atrasados} onMetricaClick={g.filtrarPorMetrica} />

      <section className="card overflow-hidden" aria-label="Lista de mantenimientos">
        <FiltrosMantenimiento
          filtros={g.filtros}
          metricas={g.metricas}
          onCambiarFiltro={g.cambiarFiltro}
          onLimpiar={g.limpiarFiltros}
          plantas={g.plantas}
          hayFiltrosActivos={g.hayFiltrosActivos}
          mostrados={mantenimientosFiltrados.length}
          total={mantenimientos.length}
        />

        {ordenados.length > 0 ? (
          <TablaMantenimientos
            mantenimientos={ordenados}
            puedeGestionar={g.puedeGestionar}
            onIniciar={g.iniciar}
            onCompletar={g.abrirEdicion}
            onEditar={g.abrirEdicion}
            onChecklist={setChecklistDe}
          />
        ) : (
          <SinMantenimientos
            sinMantenimientos={mantenimientos.length === 0}
            hayFiltrosActivos={g.hayFiltrosActivos}
            puedeGestionar={g.puedeGestionar}
            onLimpiar={g.limpiarFiltros}
            onNuevo={g.abrirNuevo}
          />
        )}
      </section>

      <ModalChecklist mantenimiento={checklistDe} onCerrar={() => setChecklistDe(null)} />

      <ModalMantenimiento
        isOpen={g.modalAbierto}
        onClose={g.cerrarModal}
        mantenimiento={g.mantenimientoEditando}
        modoCompletar={g.mantenimientoEditando?.estado === 'en_progreso'}
        onMantenimientoGuardado={g.alGuardar}
      />

    </div>
  );
}
