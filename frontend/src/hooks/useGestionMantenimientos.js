import { useEffect, useState, useMemo, useCallback } from 'react';
import { useMantenimientoStore } from '../stores/mantenimientoStore';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import {
  FILTROS_MANTENIMIENTO_VACIOS,
  ESTADO_POR_METRICA,
  calcularMetricasMantenimiento,
  filtrarMantenimientos,
  enriquecerMantenimientos,
  hayFiltrosMantenimientoActivos
} from '../domain/mantenimientos';
import { puedeGestionarEstado } from '../domain/trabajos';

/**
 * Estado de la pantalla de mantenimientos: carga, métricas, filtros, modal y acciones.
 * No toca el DOM; la exportación a archivo la hace la vista.
 */
export function useGestionMantenimientos() {
  const {
    mantenimientos,
    loading: mantenimientosLoading,
    error,
    obtenerMantenimientos,
    iniciarMantenimiento
  } = useMantenimientoStore();
  const { plantas, loading: plantasLoading, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();

  const [filtros, setFiltros] = useState(FILTROS_MANTENIMIENTO_VACIOS);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mantenimientoEditando, setMantenimientoEditando] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    Promise.all([obtenerMantenimientos(), obtenerPlantas()])
      .catch((err) => console.error('Error cargando datos:', err));
  }, [obtenerMantenimientos, obtenerPlantas]);

  const metricas = useMemo(() => calcularMetricasMantenimiento(mantenimientos), [mantenimientos]);
  const mantenimientosFiltrados = useMemo(
    () => filtrarMantenimientos(mantenimientos, plantas, filtros),
    [mantenimientos, plantas, filtros]
  );
  const mantenimientosEnriquecidos = useMemo(
    () => enriquecerMantenimientos(mantenimientosFiltrados, plantas),
    [mantenimientosFiltrados, plantas]
  );

  const abrirNuevo = useCallback(() => {
    setMantenimientoEditando(null);
    setModalAbierto(true);
  }, []);

  // Editar y completar abren el mismo modal; el modal decide el modo según el estado
  const abrirEdicion = useCallback((mantenimiento) => {
    setMantenimientoEditando(mantenimiento);
    setModalAbierto(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setModalAbierto(false);
    setMantenimientoEditando(null);
  }, []);

  const iniciar = useCallback(async (mantenimiento) => {
    try {
      await iniciarMantenimiento(mantenimiento.id);
      await obtenerMantenimientos();
    } catch (err) {
      console.error('Error al iniciar mantenimiento:', err);
    }
  }, [iniciarMantenimiento, obtenerMantenimientos]);

  const alGuardar = useCallback(() => {
    cerrarModal();
    obtenerMantenimientos();
  }, [cerrarModal, obtenerMantenimientos]);

  const cambiarFiltro = useCallback((name, value) => {
    setFiltros(prev => ({ ...prev, [name]: value }));
  }, []);

  const filtrarPorMetrica = useCallback((tipo) => {
    const estado = ESTADO_POR_METRICA[tipo];
    if (estado) setFiltros(prev => ({ ...prev, estado }));
  }, []);

  const limpiarFiltros = useCallback(() => setFiltros(FILTROS_MANTENIMIENTO_VACIOS), []);

  const refrescar = async () => {
    setRefreshing(true);
    try {
      await Promise.all([obtenerMantenimientos(), obtenerPlantas()]);
    } catch (err) {
      console.error('Error refrescando datos:', err);
    } finally {
      setRefreshing(false);
    }
  };

  return {
    user,
    mantenimientos,
    mantenimientosFiltrados,
    mantenimientosEnriquecidos,
    plantas,
    metricas,
    error,
    loading: mantenimientosLoading || plantasLoading,
    refreshing,
    filtros,
    cambiarFiltro,
    filtrarPorMetrica,
    limpiarFiltros,
    hayFiltrosActivos: hayFiltrosMantenimientoActivos(filtros),
    puedeGestionar: puedeGestionarEstado(user),
    modalAbierto,
    mantenimientoEditando,
    abrirNuevo,
    abrirEdicion,
    cerrarModal,
    iniciar,
    alGuardar,
    refrescar
  };
}
