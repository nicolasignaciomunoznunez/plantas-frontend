import React, { useEffect, useState, useCallback, useMemo } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import TarjetaEstadistica from '../components/ui/TarjetaEstadistica';
import { useReportesStore } from '../stores/reportesStore';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import ModalReporte from '../components/reportes/ModalReporte';
import ListaReportes from '../components/reportes/ListaReportes';
import { useConfirmacion } from '../hooks/useConfirmacion';
import DialogoConfirmacion from '../components/ui/DialogoConfirmacion';

export default function Reportes() {
  const { 
    reportes, 
    loading, 
    error, 
    obtenerReportes,
    descargarReporte,
    eliminarReporte
  } = useReportesStore();
  
  const { plantas, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();
  
  const [showModal, setShowModal] = useState(false);
  const [filtroPlanta, setFiltroPlanta] = useState('todas');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Carga inicial optimizada
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        await Promise.all([obtenerReportes(50), obtenerPlantas()]);
      } catch (error) {
        console.error('Error cargando datos:', error);
      }
    };
    
    cargarDatos();
  }, [obtenerReportes, obtenerPlantas]);

  const { confirmar, dialogo } = useConfirmacion();

  // Handlers optimizados con useCallback
  const handleGenerarReporte = useCallback(() => {
    setShowModal(true);
  }, []);

  const handleCerrarModal = useCallback(() => {
    setShowModal(false); // ✅ CORREGIDO: era setModalAbierto
  }, []);

  const handleDescargarReporte = useCallback(async (reporteId) => {
    try {
      await descargarReporte(reporteId);
    } catch (error) {
      console.error('Error al descargar reporte:', error);
    }
  }, [descargarReporte]);

  const handleEliminarReporte = useCallback(async (reporteId) => {
    const ok = await confirmar({
      titulo: '¿Eliminar este reporte?',
      mensaje: 'El PDF dejará de estar disponible para descargar. Esta acción no se puede deshacer.',
      accion: 'Eliminar reporte',
      peligro: true,
    });
    if (!ok) return;
    
    try {
      await eliminarReporte(reporteId);
      await obtenerReportes(50);
    } catch (error) {
      console.error('Error al eliminar reporte:', error);
      alert('Error al eliminar el reporte: ' + error.message);
    }
  }, [eliminarReporte, obtenerReportes, confirmar]);

  // Refresh manual
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([obtenerReportes(50), obtenerPlantas()]);
    } catch (error) {
      console.error('Error refrescando datos:', error);
    } finally {
      setRefreshing(false);
    }
  }, [obtenerReportes, obtenerPlantas]);

  // Filtros optimizados
  const reportesFiltrados = useMemo(() => {
    let filtrados = reportes;

    // Filtro por planta
    if (filtroPlanta !== 'todas') {
      const plantIdFiltro = parseInt(filtroPlanta);
      filtrados = filtrados.filter(reporte => 
        parseInt(reporte.plantId) === plantIdFiltro
      );
    }

    // Filtro por fechas
    if (fechaInicio) {
      const fechaInicioFiltro = new Date(fechaInicio);
      filtrados = filtrados.filter(reporte => 
        new Date(reporte.fecha) >= fechaInicioFiltro
      );
    }
    
    if (fechaFin) {
      const fechaFinFiltro = new Date(fechaFin);
      filtrados = filtrados.filter(reporte => 
        new Date(reporte.fecha) <= fechaFinFiltro
      );
    }

    return filtrados;
  }, [reportes, filtroPlanta, fechaInicio, fechaFin]);

  // Métricas optimizadas
  const metricas = useMemo(() => {
    const ahora = new Date();
    const reportesEsteMes = reportes.filter(r => {
      const fechaReporte = new Date(r.fecha);
      return fechaReporte.getMonth() === ahora.getMonth() && 
             fechaReporte.getFullYear() === ahora.getFullYear();
    });

    return {
      total: reportes.length,
      plantasActivas: plantas.length,
      esteMes: reportesEsteMes.length
    };
  }, [reportes, plantas]);

  const puedeGenerarReportes = user?.rol === 'superadmin' || user?.rol === 'admin' || user?.rol === 'tecnico';
  const hayFiltrosActivos = filtroPlanta !== 'todas' || fechaInicio || fechaFin;

  // Limpiar filtros
  const limpiarFiltros = useCallback(() => {
    setFiltroPlanta('todas');
    setFechaInicio('');
    setFechaFin('');
  }, []);

  // Loading state
  if (loading && reportes.length === 0) {
    return (
      <div className="w-full">
        <div className="animate-pulse space-y-4 sm:space-y-6">
          {/* Header skeleton */}
          <div className="card p-4 sm:p-6">
            <div className="h-6 sm:h-8 bg-secondary-200 rounded w-1/3 sm:w-1/4 mb-2"></div>
            <div className="h-4 bg-secondary-200 rounded w-1/2 sm:w-1/3"></div>
          </div>
          
          {/* Métricas skeleton */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-4 sm:p-6">
                <div className="h-4 sm:h-6 bg-secondary-200 rounded w-1/2 mb-3 sm:mb-4"></div>
                <div className="h-6 sm:h-8 bg-secondary-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
          
          {/* Filtros skeleton */}
          <div className="card p-4 sm:p-6">
            <div className="h-5 sm:h-6 bg-secondary-200 rounded w-1/4 sm:w-1/6 mb-3 sm:mb-4"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-10 sm:h-12 bg-secondary-200 rounded-lg sm:rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Mejorado - RESPONSIVE */}
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Genera y descarga los reportes de tus plantas"
        acciones={
          <>
            <button onClick={handleRefresh} disabled={refreshing} className="btn-secondary" aria-label="Actualizar lista">
              <svg aria-hidden="true" className={refreshing ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.6m14.8 2A8 8 0 0 0 4.6 9M4.6 9H9m11 11v-5h-.6m0 0a8 8 0 0 1-15.3-2m15.3 2H15" />
              </svg>
              <span className="lg:hidden">Actualizar</span>
            </button>
            {puedeGenerarReportes && (
              <button onClick={handleGenerarReporte} className="btn-primary">+ Generar reporte</button>
            )}
          </>
        }
      />

      {/* Mensaje de Error Mejorado - RESPONSIVE */}
      {error && (
        <div className="bg-error-50 border border-error-200 text-error-700 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3">
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-error-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-error-500 text-xs sm:text-sm font-bold">!</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm sm:text-base">Error al cargar reportes</p>
            <p className="text-xs sm:text-sm text-error-600 truncate">{error}</p>
          </div>
          <button
            onClick={handleRefresh}
            className="text-error-700 hover:text-error-800 font-medium text-xs sm:text-sm flex-shrink-0"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <TarjetaEstadistica titulo="Total de reportes" valor={metricas.total} />
        <TarjetaEstadistica titulo="Este mes" valor={metricas.esteMes} />
        <TarjetaEstadistica titulo="Plantas activas" valor={metricas.plantasActivas} />
      </div>

      {/* Filtros Mejorados - RESPONSIVE */}
      <div className="card p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <h2 className="text-lg font-semibold text-secondary-900">Filtros de Búsqueda</h2>
          
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-secondary-500">
            <span>Mostrando</span>
            <span className="font-semibold text-secondary-700">{reportesFiltrados.length}</span>
            <span>de</span>
            <span className="font-semibold text-secondary-700">{reportes.length}</span>
            <span>reportes</span>
            {hayFiltrosActivos && (
              <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
                Filtrado
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="space-y-2">
            <label htmlFor="reportes-filtro-planta" className="block text-sm font-medium text-secondary-700">
              Infraestructura
            </label>
            <select
              id="reportes-filtro-planta"
              value={filtroPlanta}
              onChange={(e) => setFiltroPlanta(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400 text-sm sm:text-base"
            >
              <option value="todas">Todas las infraestructuras</option>
              {plantas.map((planta) => (
                <option key={planta.id} value={planta.id}>
                  {planta.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="reportes-fecha-inicio" className="block text-sm font-medium text-secondary-700">
              Fecha Inicio
            </label>
            <input
              id="reportes-fecha-inicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400 text-sm sm:text-base"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="reportes-fecha-fin" className="block text-sm font-medium text-secondary-700">
              Fecha Fin
            </label>
            <input
              id="reportes-fecha-fin"
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400 text-sm sm:text-base"
            />
          </div>

          {/* Botón limpiar filtros */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-secondary-700 opacity-0">
              Acciones
            </label>
            {hayFiltrosActivos && (
              <button
                onClick={limpiarFiltros}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 text-secondary-700 rounded-lg sm:rounded-xl font-medium hover:bg-secondary-50 transition-all duration-200 flex items-center justify-center gap-1 sm:gap-2 text-sm sm:text-base"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden xs:inline">Limpiar Filtros</span>
                <span className="xs:hidden">Limpiar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lista de Reportes */}
      <ListaReportes 
        reportes={reportesFiltrados}
        plantas={plantas}
        onDescargarReporte={handleDescargarReporte}
        onEliminarReporte={handleEliminarReporte}
        loading={loading}
        puedeGestionar={puedeGenerarReportes}
      />

      {/* Modal para generar reportes - CORREGIDO */}
      <ModalReporte
        isOpen={showModal}
        onClose={handleCerrarModal}
        plantas={plantas}
      />

      {/* Debug Info - Solo en desarrollo */}
      {import.meta.env.DEV && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-3 sm:p-4">
          <h3 className="font-medium text-primary-800 flex items-center gap-2 text-xs sm:text-sm">
            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            Debug Info
          </h3>
          <div className="text-xs text-primary-700 space-y-1 mt-2">
            <div><strong>Reportes:</strong> {reportesFiltrados.length} filtrados de {reportes.length} totales</div>
            <div><strong>Infraestructuras:</strong> {plantas.length} cargadas</div>
            <div><strong>Usuario:</strong> {user?.nombre} ({user?.rol})</div>
          </div>
        </div>
      )}
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}