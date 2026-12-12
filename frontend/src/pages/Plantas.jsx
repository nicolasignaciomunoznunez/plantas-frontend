import { useEffect, useState } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import TarjetaEstadistica from '../components/ui/TarjetaEstadistica';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import { esSuperAdmin } from '../utils/roles';
import ModalPlanta from '../components/plantas/ModalPlanta';
import ListaPlantas from '../components/plantas/ListaPlantas';

export default function Plantas() {
  const { plantas, loading, error, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const puedeCrear = esSuperAdmin(user);
  const [showModal, setShowModal] = useState(false);
  const [plantaEditando, setPlantaEditando] = useState(null);
  const [filtroBusqueda, setFiltroBusqueda] = useState('');

  useEffect(() => {
    obtenerPlantas();
  }, [obtenerPlantas]);

  // Botón "Crear Nueva infraestructura" del dashboard: llega con state.crearPlanta
  useEffect(() => {
    if (location.state?.crearPlanta) {
      if (puedeCrear) {
        setPlantaEditando(null);
        setShowModal(true);
      }
      // Limpiar el state para que recargar o volver atrás no reabra el modal
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate, puedeCrear]);

  const handleNuevaPlanta = () => {
    setPlantaEditando(null);
    setShowModal(true);
  };

  const handleEditarPlanta = (planta) => {
    setPlantaEditando(planta);
    setShowModal(true);
  };

  const handleCerrarModal = () => {
    setShowModal(false);
    setPlantaEditando(null);
  };

  // Filtrar plantas basado en la búsqueda
  const plantasFiltradas = plantas.filter(planta =>
    planta.nombre?.toLowerCase().includes(filtroBusqueda.toLowerCase()) ||
    planta.ubicacion?.toLowerCase().includes(filtroBusqueda.toLowerCase()) ||
    planta.codigo?.toLowerCase().includes(filtroBusqueda.toLowerCase())
  );

  if (loading && plantas.length === 0) {
    return (
      <div className="w-full">
        <div className="animate-pulse space-y-6">
          {/* Header skeleton */}
          <div className="flex justify-between items-center">
            <div>
              <div className="h-8 bg-secondary-200 rounded w-64 mb-2"></div>
              <div className="h-4 bg-secondary-200 rounded w-96"></div>
            </div>
            <div className="h-10 bg-secondary-200 rounded w-40"></div>
          </div>
          
          {/* Search bar skeleton */}
          <div className="h-12 bg-secondary-200 rounded-lg"></div>
          
          {/* Stats skeleton */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="h-4 bg-secondary-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-secondary-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-secondary-200 rounded w-full"></div>
              </div>
            ))}
          </div>
          
          {/* Plants list skeleton */}
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm h-24"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Calcular estadísticas
  const estadisticas = {
    total: plantas.length,
    // Sin estado informado, la planta se muestra como "Operativa" (ver TarjetaPlanta),
    // así que se cuenta como activa para que los contadores coincidan con las tarjetas.
    activas: plantas.filter(p => !p.estado || p.estado === 'activa').length,
    mantenimiento: plantas.filter(p => p.estado === 'mantenimiento').length,
    inactivas: plantas.filter(p => p.estado === 'inactiva').length,
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Infraestructura"
        descripcion={`${estadisticas.total} ${estadisticas.total === 1 ? 'planta registrada' : 'plantas registradas'}`}
        acciones={puedeCrear && (
          <button onClick={handleNuevaPlanta} className="btn-primary">+ Nueva planta</button>
        )}
      />

      {/* Mensaje de Error Mejorado */}
      {error && (
        <div className="bg-error-50 border border-error-200 text-error-700 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-sm">
          <div className="w-6 h-6 bg-error-100 rounded-full flex items-center justify-center">
            <span className="text-error-500 text-sm font-bold">!</span>
          </div>
          <div>
            <p className="font-medium">Error al cargar infraestructuras</p>
            <p className="text-sm text-error-600">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <TarjetaEstadistica titulo="Total" valor={estadisticas.total} />
        <TarjetaEstadistica titulo="Activas" valor={estadisticas.activas} />
        <TarjetaEstadistica
          titulo="En mantenimiento"
          valor={estadisticas.mantenimiento}
          colorValor={estadisticas.mantenimiento > 0 ? 'text-warning-700' : undefined}
        />
        <TarjetaEstadistica
          titulo="Inactivas"
          valor={estadisticas.inactivas}
          colorValor={estadisticas.inactivas > 0 ? 'text-error-700' : undefined}
        />
      </div>

      {/* Barra de Búsqueda y Filtros */}
      <div className="card p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Buscar infraestructuras por nombre, ubicación o código..."
              aria-label="Buscar infraestructuras"
              value={filtroBusqueda}
              onChange={(e) => setFiltroBusqueda(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <div className="flex items-center gap-3 text-sm text-secondary-500">
            <span className="hidden sm:inline">Mostrando</span>
            <span className="font-semibold text-secondary-700">{plantasFiltradas.length}</span>
            <span>de</span>
            <span className="font-semibold text-secondary-700">{plantas.length}</span>
            <span>infraestructuras</span>
          </div>
        </div>
      </div>

      {/* Lista de Plantas */}
      <div>
        <ListaPlantas 
          plantas={plantasFiltradas}
          onEditarPlanta={handleEditarPlanta}
          loading={loading}
        />
      </div>

      {/* Modal */}
      <ModalPlanta
        isOpen={showModal}
        onClose={handleCerrarModal}
        planta={plantaEditando}
      />
    </div>
  );
}