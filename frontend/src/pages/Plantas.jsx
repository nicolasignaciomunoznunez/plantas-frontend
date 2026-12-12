import { useEffect, useState } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import TarjetaEstadistica from '../components/ui/TarjetaEstadistica';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import { esSuperAdmin, puedeGestionarPlantas } from '../utils/roles';
import Alerta from '../components/ui/Alerta';
import Buscador from '../components/ui/Buscador';
import EstadoVacio from '../components/ui/EstadoVacio';
import EsqueletoLista from '../components/ui/EsqueletoLista';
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
    return <EsqueletoLista etiqueta="Cargando infraestructura" />;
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

      {error && <Alerta tipo="error" titulo="Error al cargar infraestructuras" detalle={error} />}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <TarjetaEstadistica titulo="Total" valor={estadisticas.total} />
        <TarjetaEstadistica titulo="Operativas" valor={estadisticas.activas} />
        <TarjetaEstadistica
          titulo="En mantenimiento"
          valor={estadisticas.mantenimiento}
          colorValor={estadisticas.mantenimiento > 0 ? 'text-warning-700' : undefined}
        />
        <TarjetaEstadistica titulo="Inactivas" valor={estadisticas.inactivas} />
      </div>

      <section className="card overflow-hidden" aria-label="Lista de infraestructuras">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
          <Buscador
            className="flex-1 sm:max-w-md"
            valor={filtroBusqueda}
            onCambiar={setFiltroBusqueda}
            placeholder="Buscar por nombre o ubicación"
            etiqueta="Buscar infraestructuras"
          />
          <span className="text-sm text-secondary-500 sm:ml-auto">
            {plantasFiltradas.length === plantas.length ? `${plantas.length} plantas` : `${plantasFiltradas.length} de ${plantas.length}`}
          </span>
        </div>
        {plantas.length === 0 ? (
          <EstadoVacio titulo="Aún no hay infraestructuras" texto={puedeCrear ? 'Agrega la primera planta para asignarle incidencias y mantenimientos.' : 'Cuando te asignen una planta, aparecerá aquí.'}>
            {puedeCrear && <button onClick={handleNuevaPlanta} className="btn-primary">Nueva planta</button>}
          </EstadoVacio>
        ) : plantasFiltradas.length === 0 ? (
          <EstadoVacio titulo="No hay plantas con esa búsqueda" texto="Prueba con otro nombre o ubicación.">
            <button onClick={() => setFiltroBusqueda('')} className="btn-secondary">Limpiar búsqueda</button>
          </EstadoVacio>
        ) : (
          <ListaPlantas plantas={plantasFiltradas} onEditarPlanta={handleEditarPlanta} puedeGestionar={puedeGestionarPlantas(user)} />
        )}
      </section>

      {/* Modal */}
      <ModalPlanta
        isOpen={showModal}
        onClose={handleCerrarModal}
        planta={plantaEditando}
      />
    </div>
  );
}