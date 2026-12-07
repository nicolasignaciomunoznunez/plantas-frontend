import { useEffect, useState, useMemo, useCallback } from 'react';
import { useIncidenciasStore } from '../stores/incidenciasStore';
import { useAuthStore } from '../stores/authStore';
import { calcularEstadisticasIncidencias, filtrarIncidencias, mensajeCambioEstado } from '../domain/incidencias';
import { puedeGestionarEstado } from '../domain/trabajos';

/**
 * Estado de la pantalla de incidencias: carga, filtros, estadísticas, modal y mensajes.
 * No toca el DOM; la exportación a archivo la hace la vista con las incidencias filtradas.
 */
export function useGestionIncidencias() {
  const {
    incidencias,
    loading,
    error,
    obtenerIncidencias,
    cambiarEstadoIncidencia,
    limpiarError
  } = useIncidenciasStore();
  const { user } = useAuthStore();

  const [showModal, setShowModal] = useState(false);
  const [incidenciaEditando, setIncidenciaEditando] = useState(null);
  const [modoCompletar, setModoCompletar] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroBusqueda, setFiltroBusqueda] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    obtenerIncidencias(50).catch((err) => console.error('Error cargando incidencias:', err));
  }, [obtenerIncidencias]);

  // Los mensajes desaparecen a los 5 segundos
  useEffect(() => {
    if (!error && !successMessage) return undefined;
    const timer = setTimeout(() => {
      if (error) limpiarError();
      if (successMessage) setSuccessMessage('');
    }, 5000);
    return () => clearTimeout(timer);
  }, [error, successMessage, limpiarError]);

  const abrirNueva = useCallback(() => {
    setIncidenciaEditando(null);
    setShowModal(true);
  }, []);

  const abrirEdicion = useCallback((incidencia) => {
    setIncidenciaEditando(incidencia);
    setShowModal(true);
  }, []);

  const abrirCompletar = useCallback((incidencia) => {
    setIncidenciaEditando(incidencia);
    setModoCompletar(true);
    setShowModal(true);
  }, []);

  const cerrarModal = useCallback(() => {
    setShowModal(false);
    setIncidenciaEditando(null);
    setModoCompletar(false);
  }, []);

  const cambiarEstado = useCallback(async (id, nuevoEstado) => {
    try {
      await cambiarEstadoIncidencia(id, nuevoEstado);
      setSuccessMessage(mensajeCambioEstado(nuevoEstado));
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  }, [cambiarEstadoIncidencia]);

  const refrescar = useCallback(async () => {
    setRefreshing(true);
    try {
      await obtenerIncidencias(50);
      setSuccessMessage('Datos actualizados correctamente');
    } catch (err) {
      console.error('Error refrescando incidencias:', err);
    } finally {
      setRefreshing(false);
    }
  }, [obtenerIncidencias]);

  // El modal muestra su propia confirmación y se cierra solo; aquí solo se recarga la lista
  const alGuardar = useCallback((mensaje) => {
    obtenerIncidencias(50);
    setSuccessMessage(mensaje || (incidenciaEditando ? 'Incidencia actualizada' : 'Incidencia reportada'));
  }, [obtenerIncidencias, incidenciaEditando]);

  const limpiarFiltros = useCallback(() => {
    setFiltroEstado('todos');
    setFiltroBusqueda('');
  }, []);

  const estadisticas = useMemo(() => calcularEstadisticasIncidencias(incidencias), [incidencias]);
  const incidenciasFiltradas = useMemo(
    () => filtrarIncidencias(incidencias, { estado: filtroEstado, busqueda: filtroBusqueda }),
    [incidencias, filtroEstado, filtroBusqueda]
  );

  return {
    user,
    incidencias,
    incidenciasFiltradas,
    estadisticas,
    loading,
    error,
    limpiarError,
    refreshing,
    successMessage,
    setSuccessMessage,
    filtroEstado,
    setFiltroEstado,
    filtroBusqueda,
    setFiltroBusqueda,
    hayFiltrosActivos: filtroEstado !== 'todos' || filtroBusqueda !== '',
    limpiarFiltros,
    puedeGestionar: puedeGestionarEstado(user),
    showModal,
    incidenciaEditando,
    modoCompletar,
    abrirNueva,
    abrirEdicion,
    abrirCompletar,
    cerrarModal,
    cambiarEstado,
    refrescar,
    alGuardar
  };
}
