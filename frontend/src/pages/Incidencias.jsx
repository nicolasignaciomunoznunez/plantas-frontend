import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGestionIncidencias } from '../hooks/useGestionIncidencias';
import { incidenciasParaExportar, ordenarIncidencias } from '../domain/incidencias';
import { filasACSV } from '../domain/csv';
import { descargarCSV, fechaParaArchivo } from '../utils/descargarArchivo';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import ModalIncidencia from '../components/incidencias/ModalIncidencia';
import TablaIncidencias, { ListaIncidenciasMovil } from '../components/incidencias/TablaIncidencias';
import EsqueletoLista from '../components/ui/EsqueletoLista';
import FiltrosIncidencias from '../components/incidencias/FiltrosIncidencias';
import { SinResultadosIncidencias, SinIncidencias } from '../components/incidencias/EstadosVaciosIncidencias';
import Alerta from '../components/ui/Alerta';

export default function Incidencias() {
  const g = useGestionIncidencias();
  const { incidencias, incidenciasFiltradas, loading, abrirNueva } = g;
  const location = useLocation();
  const navigate = useNavigate();

  // "Nueva incidencia" desde el resumen o la barra inferior abre el formulario
  useEffect(() => {
    if (location.state?.nuevaIncidencia) {
      abrirNueva();
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, abrirNueva, navigate]);

  const ordenadas = useMemo(() => ordenarIncidencias(incidenciasFiltradas), [incidenciasFiltradas]);

  const exportar = () => {
    if (incidenciasFiltradas.length === 0) return;
    descargarCSV(filasACSV(incidenciasParaExportar(incidenciasFiltradas)), `incidencias-${fechaParaArchivo()}.csv`);
    g.setSuccessMessage(`Exportadas ${incidenciasFiltradas.length} incidencias correctamente`);
  };

  if (loading && incidencias.length === 0) {
    return <EsqueletoLista etiqueta="Cargando incidencias" />;
  }

  const propsLista = {
    incidencias: ordenadas,
    puedeGestionar: g.puedeGestionar,
    onEditar: g.abrirEdicion,
    onCompletar: g.abrirCompletar,
    onCambiarEstado: g.cambiarEstado,
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <EncabezadoPagina
        titulo="Incidencias"
        descripcion={
          g.estadisticas.criticas > 0
            ? `${g.estadisticas.criticas} ${g.estadisticas.criticas === 1 ? 'crítica sin resolver' : 'críticas sin resolver'}, ordenadas de la más urgente a la menos`
            : 'Problemas reportados en tus plantas, de la más urgente a la menos'
        }
        acciones={
          <>
            <button onClick={g.refrescar} disabled={g.refreshing} className="btn-secondary" aria-label="Actualizar lista">
              <svg aria-hidden="true" className={g.refreshing ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.6m14.8 2A8 8 0 0 0 4.6 9M4.6 9H9m11 11v-5h-.6m0 0a8 8 0 0 1-15.3-2m15.3 2H15" />
              </svg>
              <span className="lg:hidden">Actualizar</span>
            </button>
            <button onClick={exportar} disabled={incidenciasFiltradas.length === 0} className="btn-secondary">
              Exportar CSV
            </button>
            {/* En móvil se reporta desde el botón + de la barra inferior */}
            <button onClick={abrirNueva} className="btn-primary hidden lg:inline-flex">+ Nueva incidencia</button>
          </>
        }
      />

      {g.error && (
        <Alerta tipo="error" titulo="Error al cargar incidencias" detalle={g.error} onCerrar={() => g.limpiarError()} />
      )}

      {g.successMessage && (
        <Alerta tipo="exito" titulo="Listo" detalle={g.successMessage} onCerrar={() => g.setSuccessMessage('')} />
      )}

      <section className="card overflow-hidden" aria-label="Lista de incidencias">
        <FiltrosIncidencias
          estadisticas={g.estadisticas}
          filtroEstado={g.filtroEstado}
          filtroBusqueda={g.filtroBusqueda}
          onCambiarEstado={g.setFiltroEstado}
          onCambiarBusqueda={g.setFiltroBusqueda}
          onLimpiar={g.limpiarFiltros}
          hayFiltrosActivos={g.hayFiltrosActivos}
          mostradas={incidenciasFiltradas.length}
          total={incidencias.length}
        />

        {incidencias.length === 0 && !loading ? (
          <SinIncidencias onNueva={abrirNueva} />
        ) : ordenadas.length === 0 ? (
          <SinResultadosIncidencias hayFiltrosActivos={g.hayFiltrosActivos} onLimpiar={g.limpiarFiltros} />
        ) : (
          <>
            <div className="hidden lg:block">
              <TablaIncidencias {...propsLista} />
            </div>
            <div className="lg:hidden">
              <ListaIncidenciasMovil {...propsLista} />
            </div>
          </>
        )}
      </section>

      <ModalIncidencia
        isOpen={g.showModal}
        onClose={g.cerrarModal}
        incidencia={g.incidenciaEditando}
        modoCompletar={g.modoCompletar}
        onIncidenciaGuardada={g.alGuardar}
      />
    </div>
  );
}
