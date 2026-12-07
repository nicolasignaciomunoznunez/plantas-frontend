// components/administracion/AsignacionPlantas.jsx
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { plantasService } from '../../services/plantasService';
import { authService } from '../../services/authService';

export default function AsignacionPlantas() {
  const { user } = useAuthStore();
  const [plantas, setPlantas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [plantasCompletas, setPlantasCompletas] = useState({});
  const [loading, setLoading] = useState(true);
  const [asignando, setAsignando] = useState(false);
  const [filtros, setFiltros] = useState({
    rol: 'tecnico',
    plantaId: '',
    vista: 'por-usuario'
  });

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Cargar plantas
      const plantasResponse = await plantasService.obtenerPlantas(100, 1);
      console.log('📦 Plantas cargadas:', plantasResponse.plantas);
      setPlantas(plantasResponse.plantas || []);

      // Cargar usuarios
      const usuariosResponse = await authService.obtenerUsuarios();
      console.log('👥 Usuarios cargados:', usuariosResponse.usuarios);
      setUsuarios(usuariosResponse.usuarios || []);

      // Cargar datos completos de cada planta
      const plantasCompletasData = {};
      for (const planta of plantasResponse.plantas || []) {
        try {
          const plantaCompleta = await plantasService.obtenerPlantaCompleta(planta.id);
          console.log(`🏭 Planta ${planta.id} completa:`, plantaCompleta);
          plantasCompletasData[planta.id] = plantaCompleta.planta;
        } catch (error) {
          console.error(`Error cargando planta ${planta.id}:`, error);
          plantasCompletasData[planta.id] = planta;
        }
      }
      setPlantasCompletas(plantasCompletasData);

    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NUEVA LÓGICA: Plantas asignadas a usuario (muchos-a-muchos)
  const obtenerPlantasAsignadasUsuario = (usuarioId, rol) => {
    return plantas.filter(planta => {
      const plantaCompleta = plantasCompletas[planta.id];
      if (!plantaCompleta) return false;
      
      if (rol === 'tecnico') {
        return plantaCompleta.tecnicos?.some(t => t.id === usuarioId) || planta.tecnicoId === usuarioId;
      } else if (rol === 'cliente') {
        return plantaCompleta.clientes?.some(c => c.id === usuarioId) || planta.clienteId === usuarioId;
      }
      return false;
    });
  };

  // ✅ CORREGIDO: Función de asignación mejorada
  const asignarPlantaUsuario = async (usuarioId, plantaId, asignar = true) => {
    try {
      setAsignando(true);
      
      const usuario = usuarios.find(u => u.id === usuarioId);
      
      if (asignar) {
        if (usuario.rol === 'tecnico') {
          // ✅ TÉCNICO: Usar sistema muchos-a-muchos
          const plantaCompleta = plantasCompletas[plantaId];
          const tecnicosActuales = plantaCompleta?.tecnicos?.map(t => t.id) || [];
          
          if (tecnicosActuales.includes(usuarioId)) {
            alert('⚠️ Este técnico ya está asignado a esta planta');
            return;
          }
          
          const nuevosTecnicos = [...tecnicosActuales, usuarioId];
          await plantasService.asignarMultiplesTecnicos(plantaId, nuevosTecnicos);
          
        } else if (usuario.rol === 'cliente') {
          // ✅ CLIENTE: Ahora usa el método muchos-a-muchos (pero con validación de 1 planta)
          const response = await plantasService.asignarPlantaUsuario({
            usuarioId,
            plantaId,
            accion: 'asignar'
          });
          
          // Manejar errores específicos
          if (!response.success) {
            if (response.message.includes('ya tiene una planta asignada')) {
              alert('❌ Este cliente ya tiene una planta asignada');
            } else if (response.message.includes('ya está asignado')) {
              alert('⚠️ Este cliente ya está en esta planta');
            } else {
              alert(`❌ Error: ${response.message}`);
            }
            return;
          }
        }
      } else {
        // Desasignar - usar el método general
        const response = await plantasService.asignarPlantaUsuario({
          usuarioId,
          plantaId,
          accion: 'desasignar'
        });
        
        if (!response.success) {
          alert(`❌ Error al desasignar: ${response.message}`);
          return;
        }
      }

      // Recargar datos
      await cargarDatos();
      alert('✅ Operación completada correctamente');

    } catch (error) {
      console.error('Error asignando planta:', error);
      alert('❌ Error del servidor al procesar la solicitud');
    } finally {
      setAsignando(false);
    }
  };

  // Filtrar usuarios por rol
  const usuariosFiltrados = usuarios.filter(usuario => 
    usuario.rol === filtros.rol && usuario.id !== user.id
  );

  // Filtrar plantas disponibles
  const plantasDisponibles = plantas.filter(planta => 
    !filtros.plantaId || planta.id === parseInt(filtros.plantaId)
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-secondary-600 font-medium">Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl lg:text-4xl font-heading font-bold text-secondary-900">
          Asignación de Infraestructura
        </h2>
        <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
          Gestiona las asignaciones de infraestructuras entre técnicos y clientes del sistema
        </p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-secondary-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-secondary-700">
              Tipo de Usuario
            </label>
            <select
              value={filtros.rol}
              onChange={(e) => setFiltros({...filtros, rol: e.target.value})}
              className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
            >
              <option value="tecnico">👨‍🔧 Técnicos</option>
              <option value="cliente">👥 Clientes</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-secondary-700">
              Filtrar Infraestructura
            </label>
            <select
              value={filtros.plantaId}
              onChange={(e) => setFiltros({...filtros, plantaId: e.target.value})}
              className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
            >
              <option value="">🌿 Todas las infraestructuras</option>
              {plantas.map(planta => (
                <option key={planta.id} value={planta.id}>
                  {planta.nombre} - {planta.ubicacion}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-secondary-700">
              Vista
            </label>
            <select
              value={filtros.vista}
              onChange={(e) => setFiltros({...filtros, vista: e.target.value})}
              className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
            >
              <option value="por-usuario">👤 Por Usuario</option>
              <option value="por-planta">🏭 Por infraestructura</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={cargarDatos}
              className="w-full bg-secondary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-secondary-700 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-sm md:text-base"
            >
              <span>🔄</span>
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-xs md:text-sm font-medium">Total Infraestructuras</p>
              <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">{plantas.length}</p>
            </div>
            <div className="text-2xl md:text-3xl">🏭</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-xs md:text-sm font-medium">Técnicos Activos</p>
              <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">
                {usuarios.filter(u => u.rol === 'tecnico').length}
              </p>
            </div>
            <div className="text-2xl md:text-3xl">👨‍🔧</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-success-500 to-success-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-success-100 text-xs md:text-sm font-medium">Clientes Activos</p>
              <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">
                {usuarios.filter(u => u.rol === 'cliente').length}
              </p>
            </div>
            <div className="text-2xl md:text-3xl">👥</div>
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      {filtros.vista === 'por-usuario' ? (
        <VistaPorUsuario
          usuarios={usuariosFiltrados}
          plantas={plantas}
          plantasCompletas={plantasCompletas}
          onAsignar={asignarPlantaUsuario}
          asignando={asignando}
          obtenerPlantasAsignadas={obtenerPlantasAsignadasUsuario}
          filtros={filtros}
        />
      ) : (
        <VistaPorPlanta
          plantas={plantas}
          plantasCompletas={plantasCompletas}
          usuarios={usuarios}
          onAsignar={asignarPlantaUsuario}
          asignando={asignando}
          filtros={filtros}
        />
      )}
    </div>
  );
}

// ✅ VISTA POR USUARIO
function VistaPorUsuario({ usuarios, plantas, plantasCompletas, onAsignar, asignando, obtenerPlantasAsignadas, filtros }) {
  if (usuarios.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 md:p-12 text-center shadow-soft border border-secondary-100">
        <div className="text-4xl md:text-6xl mb-4">👥</div>
        <h3 className="text-lg md:text-xl font-semibold text-secondary-900 mb-2">
          No hay {filtros.rol === 'tecnico' ? 'técnicos' : 'clientes'} disponibles
        </h3>
        <p className="text-secondary-600 text-sm md:text-base">
          No se encontraron {filtros.rol === 'tecnico' ? 'técnicos' : 'clientes'} para mostrar con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl md:text-2xl font-heading font-bold text-secondary-900">
        {filtros.rol === 'tecnico' ? '👨‍🔧 Técnicos' : '👥 Clientes'} del Sistema
      </h3>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
        {usuarios.map(usuario => (
          <UsuarioAsignacion
            key={usuario.id}
            usuario={usuario}
            plantas={plantas}
            plantasCompletas={plantasCompletas}
            onAsignar={onAsignar}
            asignando={asignando}
            obtenerPlantasAsignadas={obtenerPlantasAsignadas}
          />
        ))}
      </div>
    </div>
  );
}

// ✅ VISTA POR PLANTA
function VistaPorPlanta({ plantas, plantasCompletas, usuarios, onAsignar, asignando, filtros }) {
  const plantasFiltradas = plantas.filter(planta => 
    !filtros.plantaId || planta.id === parseInt(filtros.plantaId)
  );

  if (plantasFiltradas.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 md:p-12 text-center shadow-soft border border-secondary-100">
        <div className="text-4xl md:text-6xl mb-4">🏭</div>
        <h3 className="text-lg md:text-xl font-semibold text-secondary-900 mb-2">
          No hay plantas disponibles
        </h3>
        <p className="text-secondary-600 text-sm md:text-base">
          No se encontraron plantas para mostrar con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-xl md:text-2xl font-heading font-bold text-secondary-900">🏭 Plantas del Sistema</h3>
      
      <div className="grid grid-cols-1 gap-4 md:gap-6">
        {plantasFiltradas.map(planta => (
          <PlantaAsignacion
            key={planta.id}
            planta={planta}
            plantaCompleta={plantasCompletas[planta.id]}
            usuarios={usuarios}
            onAsignar={onAsignar}
            asignando={asignando}
          />
        ))}
      </div>
    </div>
  );
}

// ✅ COMPONENTE USUARIO INDIVIDUAL - RESPONSIVE
function UsuarioAsignacion({ usuario, plantas, plantasCompletas, onAsignar, asignando, obtenerPlantasAsignadas }) {
  const [mostrarPlantas, setMostrarPlantas] = useState(false);

  // Plantas asignadas a este usuario (muchos-a-muchos)
  const plantasAsignadas = obtenerPlantasAsignadas(usuario.id, usuario.rol);

  // Plantas disponibles para asignar
  const plantasParaAsignar = plantas.filter(planta => 
    !plantasAsignadas.some(pa => pa.id === planta.id)
  );

  return (
    <div className="bg-white rounded-2xl p-4 md:p-6 shadow-soft border border-secondary-100 hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3 md:space-x-4">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-lg">
            {usuario.nombre.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-heading font-semibold text-secondary-900 text-base md:text-lg truncate">{usuario.nombre}</h4>
            <p className="text-secondary-600 text-xs md:text-sm truncate">{usuario.email}</p>
            <div className="flex items-center space-x-2 mt-1 md:mt-2">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                usuario.rol === 'tecnico' 
                  ? 'bg-orange-100 text-orange-800 border border-orange-200'
                  : 'bg-success-100 text-success-800 border border-success-200'
              }`}>
                {usuario.rol === 'tecnico' ? '👨‍🔧 Técnico' : '👥 Cliente'}
              </span>
              <span className="text-secondary-500 text-xs md:text-sm font-medium">
                {plantasAsignadas.length} planta(s)
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setMostrarPlantas(!mostrarPlantas)}
          disabled={asignando}
          className="bg-primary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-primary-700 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 text-sm md:text-base w-full sm:w-auto"
        >
          <span>{mostrarPlantas ? '▲' : '▼'}</span>
          {mostrarPlantas ? 'Ocultar' : 'Gestionar'}
        </button>
      </div>

      {/* Panel de asignación */}
      {mostrarPlantas && (
        <div className="mt-4 md:mt-6 border-t border-secondary-200 pt-4 md:pt-6 animate-fade-in-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
            {/* Plantas Asignadas */}
            <div>
              <h5 className="font-heading font-semibold text-secondary-900 text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
                <span>✅</span>
                Plantas Asignadas
              </h5>
              <div className="space-y-2 md:space-y-3">
                {plantasAsignadas.length === 0 ? (
                  <div className="bg-secondary-50 rounded-xl p-3 md:p-4 text-center">
                    <p className="text-secondary-500 text-xs md:text-sm">No hay plantas asignadas</p>
                  </div>
                ) : (
                  plantasAsignadas.map(planta => (
                    <div key={planta.id} className="bg-secondary-50 rounded-xl p-3 md:p-4 border border-secondary-200 hover:border-secondary-300 transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-secondary-900 block text-sm md:text-base truncate">{planta.nombre}</span>
                          <p className="text-secondary-600 text-xs md:text-sm truncate">{planta.ubicacion}</p>
                        </div>
                        <button
                          onClick={() => onAsignar(usuario.id, planta.id, false)}
                          disabled={asignando}
                          className="bg-error-100 text-error-700 px-3 md:px-4 py-1 md:py-2 rounded-lg font-medium hover:bg-error-200 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-1 md:gap-2 text-xs md:text-sm w-full sm:w-auto mt-2 sm:mt-0"
                        >
                          {asignando ? (
                            <>
                              <div className="animate-spin rounded-full h-3 w-3 md:h-4 md:w-4 border-b-2 border-error-700"></div>
                              <span>...</span>
                            </>
                          ) : (
                            <>
                              <span>🗑️</span>
                              Quitar
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Asignar Nueva Planta */}
            <div>
              <h5 className="font-heading font-semibold text-secondary-900 text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
                <span>⭐</span>
                Asignar Nueva Planta
              </h5>
              <div className="space-y-2 md:space-y-3">
                {plantasParaAsignar.length === 0 ? (
                  <div className="bg-primary-50 rounded-xl p-3 md:p-4 text-center border border-primary-200">
                    <p className="text-primary-700 text-xs md:text-sm">No hay plantas disponibles</p>
                  </div>
                ) : (
                  plantasParaAsignar.map(planta => (
                    <div key={planta.id} className="bg-primary-50 rounded-xl p-3 md:p-4 border border-primary-200 hover:border-primary-300 transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-secondary-900 block text-sm md:text-base truncate">{planta.nombre}</span>
                          <p className="text-secondary-600 text-xs md:text-sm truncate">{planta.ubicacion}</p>
                        </div>
                        <button
                          onClick={() => onAsignar(usuario.id, planta.id, true)}
                          disabled={asignando}
                          className="bg-success-100 text-success-700 px-3 md:px-4 py-1 md:py-2 rounded-lg font-medium hover:bg-success-200 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-1 md:gap-2 text-xs md:text-sm w-full sm:w-auto mt-2 sm:mt-0"
                        >
                          {asignando ? (
                            <>
                              <div className="animate-spin rounded-full h-3 w-3 md:h-4 md:w-4 border-b-2 border-success-700"></div>
                              <span>...</span>
                            </>
                          ) : (
                            <>
                              <span>➕</span>
                              Asignar
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ COMPONENTE PLANTA INDIVIDUAL - RESPONSIVE
function PlantaAsignacion({ planta, plantaCompleta, usuarios, onAsignar, asignando }) {
  const [mostrarAsignaciones, setMostrarAsignaciones] = useState(false);

  const tecnicosAsignados = plantaCompleta?.tecnicos || [];
  const clientesAsignados = plantaCompleta?.clientes || [];

  return (
    <div className="bg-white rounded-2xl p-4 md:p-6 shadow-soft border border-secondary-100 hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3 md:space-x-4">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-success-500 to-success-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-lg">
            🏭
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-heading font-semibold text-secondary-900 text-base md:text-lg truncate">{planta.nombre}</h4>
            <p className="text-secondary-600 text-xs md:text-sm truncate">{planta.ubicacion}</p>
            <div className="flex items-center space-x-3 md:space-x-4 mt-1 md:mt-2">
              <span className="text-secondary-500 text-xs md:text-sm font-medium">
                👨‍🔧 {tecnicosAsignados.length}
              </span>
              <span className="text-secondary-500 text-xs md:text-sm font-medium">
                👥 {clientesAsignados.length}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setMostrarAsignaciones(!mostrarAsignaciones)}
          className="bg-primary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-primary-700 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-sm md:text-base w-full sm:w-auto"
        >
          <span>{mostrarAsignaciones ? '▲' : '▼'}</span>
          {mostrarAsignaciones ? 'Ocultar' : 'Ver Asignaciones'}
        </button>
      </div>

      {mostrarAsignaciones && (
        <div className="mt-4 md:mt-6 border-t border-secondary-200 pt-4 md:pt-6 animate-fade-in-up">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
            {/* Técnicos Asignados */}
            <div>
              <h5 className="font-heading font-semibold text-secondary-900 text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
                <span>👨‍🔧</span>
                Técnicos Asignados
              </h5>
              <div className="space-y-2 md:space-y-3">
                {tecnicosAsignados.length === 0 ? (
                  <div className="bg-orange-50 rounded-xl p-3 md:p-4 text-center border border-orange-200">
                    <p className="text-orange-700 text-xs md:text-sm">No hay técnicos asignados</p>
                  </div>
                ) : (
                  tecnicosAsignados.map(tecnico => (
                    <div key={tecnico.id} className="bg-orange-50 rounded-xl p-3 md:p-4 border border-orange-200">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-secondary-900 block text-sm md:text-base truncate">{tecnico.nombre}</span>
                          <p className="text-secondary-600 text-xs md:text-sm truncate">{tecnico.email}</p>
                        </div>
                        <button
                          onClick={() => onAsignar(tecnico.id, planta.id, false)}
                          disabled={asignando}
                          className="bg-error-100 text-error-700 px-2 md:px-3 py-1 rounded-lg text-xs hover:bg-error-200 transition-colors disabled:opacity-50 flex items-center justify-center w-full sm:w-auto mt-2 sm:mt-0"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Clientes Asignados */}
            <div>
              <h5 className="font-heading font-semibold text-secondary-900 text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
                <span>👥</span>
                Clientes Asignados
              </h5>
              <div className="space-y-2 md:space-y-3">
                {clientesAsignados.length === 0 ? (
                  <div className="bg-success-50 rounded-xl p-3 md:p-4 text-center border border-success-200">
                    <p className="text-success-700 text-xs md:text-sm">No hay clientes asignados</p>
                  </div>
                ) : (
                  clientesAsignados.map(cliente => (
                    <div key={cliente.id} className="bg-success-50 rounded-xl p-3 md:p-4 border border-success-200">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-secondary-900 block text-sm md:text-base truncate">{cliente.nombre}</span>
                          <p className="text-secondary-600 text-xs md:text-sm truncate">{cliente.email}</p>
                        </div>
                        <button
                          onClick={() => onAsignar(cliente.id, planta.id, false)}
                          disabled={asignando}
                          className="bg-error-100 text-error-700 px-2 md:px-3 py-1 rounded-lg text-xs hover:bg-error-200 transition-colors disabled:opacity-50 flex items-center justify-center w-full sm:w-auto mt-2 sm:mt-0"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}