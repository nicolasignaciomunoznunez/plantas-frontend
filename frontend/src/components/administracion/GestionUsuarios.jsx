// components/administracion/GestionUsuarios.jsx
import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { authService } from '../../services/authService';

export default function GestionUsuarios() {
  const { user } = useAuthStore();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [filtros, setFiltros] = useState({
    rol: '',
    busqueda: ''
  });

  // Cargar usuarios
  const cargarUsuarios = useCallback(async () => {
    try {
      setLoading(true);
      const response = await authService.obtenerUsuarios();
      
      if (response.success) {
        // Se guardan todos: las estadísticas cuentan al usuario actual,
        // pero la lista editable lo excluye (no puede cambiar su propio rol).
        setUsuarios(response.usuarios || []);
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const cambiarRolUsuario = async (usuarioId, nuevoRol) => {
    try {
      setActualizando(true);
      
      const response = await authService.actualizarRolUsuario(usuarioId, nuevoRol);
      
      if (response.success) {
        // Actualizar lista local
        setUsuarios(prev => prev.map(u => 
          u.id === usuarioId ? { ...u, rol: nuevoRol } : u
        ));
      }
      
      return response;
    } catch (error) {
      console.error('Error cambiando rol:', error);
      return { success: false, message: error.message };
    } finally {
      setActualizando(false);
    }
  };

  // Filtrar usuarios (sin el usuario actual)
  const usuariosFiltrados = usuarios.filter(usuario => {
    if (usuario.id === user?.id) return false;
    const coincideRol = !filtros.rol || usuario.rol === filtros.rol;
    const coincideBusqueda = !filtros.busqueda || 
      usuario.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase()) ||
      usuario.email.toLowerCase().includes(filtros.busqueda.toLowerCase());
    
    return coincideRol && coincideBusqueda;
  });

  // Estadísticas
  const estadisticas = {
    total: usuarios.length,
    superadmin: usuarios.filter(u => u.rol === 'superadmin').length,
    admin: usuarios.filter(u => u.rol === 'admin').length,
    tecnico: usuarios.filter(u => u.rol === 'tecnico').length,
    cliente: usuarios.filter(u => u.rol === 'cliente').length
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-secondary-600 font-medium">Cargando usuarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl lg:text-4xl font-heading font-bold text-secondary-900">
          Gestión de Usuarios
        </h2>
        <p className="text-xl text-secondary-600 max-w-2xl mx-auto">
          Administra los roles y permisos de todos los usuarios del sistema
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
        <div className="bg-white border border-secondary-200 rounded-2xl p-4 md:p-6 shadow-soft text-center">
          <div className="text-2xl md:text-3xl font-bold text-secondary-800">{estadisticas.total}</div>
          <div className="text-secondary-500 text-xs md:text-sm font-medium mt-1 md:mt-2">Total</div>
        </div>
        
        <div className="bg-white border border-secondary-200 rounded-2xl p-4 md:p-6 shadow-soft text-center">
          <div className="text-2xl md:text-3xl font-bold text-purple-600">{estadisticas.superadmin}</div>
          <div className="text-secondary-500 text-xs md:text-sm font-medium mt-1 md:mt-2">Super Admin</div>
        </div>
        
        <div className="bg-white border border-secondary-200 rounded-2xl p-4 md:p-6 shadow-soft text-center">
          <div className="text-2xl md:text-3xl font-bold text-cyan-600">{estadisticas.admin}</div>
          <div className="text-secondary-500 text-xs md:text-sm font-medium mt-1 md:mt-2">Administrador</div>
        </div>
        
        <div className="bg-white border border-secondary-200 rounded-2xl p-4 md:p-6 shadow-soft text-center">
          <div className="text-2xl md:text-3xl font-bold text-orange-600">{estadisticas.tecnico}</div>
          <div className="text-secondary-500 text-xs md:text-sm font-medium mt-1 md:mt-2">Técnicos</div>
        </div>
        
        <div className="bg-white border border-secondary-200 rounded-2xl p-4 md:p-6 shadow-soft text-center">
          <div className="text-2xl md:text-3xl font-bold text-success-600">{estadisticas.cliente}</div>
          <div className="text-secondary-500 text-xs md:text-sm font-medium mt-1 md:mt-2">Clientes</div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-secondary-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div className="space-y-2">
            <label htmlFor="usuarios-filtro-rol" className="block text-sm font-semibold text-secondary-700">
              Filtrar por Rol
            </label>
            <select
              id="usuarios-filtro-rol"
              value={filtros.rol}
              onChange={(e) => setFiltros({...filtros, rol: e.target.value})}
              className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
            >
              <option value="">🎭 Todos los roles</option>
              <option value="superadmin">👑 Super Admin</option>
              <option value="admin">⚡ Administrador</option>
              <option value="tecnico">👨‍🔧 Técnico</option>
              <option value="cliente">👥 Cliente</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="usuarios-busqueda" className="block text-sm font-semibold text-secondary-700">
              Buscar Usuario
            </label>
            <input
              id="usuarios-busqueda"
              type="text"
              placeholder="🔍 Nombre o email..."
              value={filtros.busqueda}
              onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
              className="w-full px-3 md:px-4 py-2 md:py-3 border border-secondary-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300 bg-secondary-50 hover:bg-white text-sm md:text-base"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={cargarUsuarios}
              className="w-full bg-white border border-secondary-300 text-secondary-700 px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-sm hover:bg-secondary-50 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-sm md:text-base"
            >
              <span>🔄</span>
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Usuarios */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h3 className="text-xl md:text-2xl font-heading font-bold text-secondary-900">
            👥 Usuarios del Sistema ({usuariosFiltrados.length})
          </h3>
          <span className="text-sm text-secondary-500 bg-secondary-100 px-3 py-1 rounded-full">
            {user.rol === 'superadmin' ? '⚡ Puedes cambiar todos los roles' : '👀 Solo modo lectura'}
          </span>
        </div>

        {usuariosFiltrados.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 md:p-12 text-center shadow-soft border border-secondary-100">
            <div className="text-4xl md:text-6xl mb-4">🔍</div>
            <h3 className="text-lg md:text-xl font-semibold text-secondary-900 mb-2">
              No se encontraron usuarios
            </h3>
            <p className="text-secondary-600 text-sm md:text-base">
              {usuarios.some(u => u.id !== user?.id)
                ? 'No hay usuarios que coincidan con los filtros aplicados'
                : 'Por ahora solo existe tu cuenta. Los nuevos usuarios aparecerán aquí cuando se registren.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:gap-6">
            {usuariosFiltrados.map(usuario => (
              <UsuarioItem
                key={usuario.id}
                usuario={usuario}
                onCambiarRol={cambiarRolUsuario}
                actualizando={actualizando}
                puedeEditar={user.rol === 'superadmin' && usuario.rol !== 'superadmin'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ✅ COMPONENTE USUARIO INDIVIDUAL - RESPONSIVE
function UsuarioItem({ usuario, onCambiarRol, actualizando, puedeEditar }) {
  const [mostrarOpciones, setMostrarOpciones] = useState(false);
  const [cambiandoRol, setCambiandoRol] = useState(false);

  const handleCambiarRol = async (nuevoRol) => {
    if (!puedeEditar) return;
    
    setCambiandoRol(true);
    const resultado = await onCambiarRol(usuario.id, nuevoRol);
    setCambiandoRol(false);
    setMostrarOpciones(false);
    
    if (!resultado.success) {
      alert(`❌ Error: ${resultado.message}`);
    } else {
      alert('✅ Rol actualizado correctamente');
    }
  };

  const getRolColor = (rol) => {
    switch (rol) {
      case 'superadmin': return 'bg-gradient-to-br from-purple-500 to-purple-600 text-white border-purple-200';
      case 'admin': return 'bg-gradient-to-br from-cyan-500 to-cyan-600 text-white border-cyan-200';
      case 'tecnico': return 'bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-200';
      case 'cliente': return 'bg-gradient-to-br from-success-500 to-success-600 text-white border-success-200';
      default: return 'bg-gradient-to-br from-secondary-500 to-secondary-600 text-white border-secondary-200';
    }
  };

  const getRolIcono = (rol) => {
    switch (rol) {
      case 'superadmin': return '👑';
      case 'admin': return '⚡';
      case 'tecnico': return '👨‍🔧';
      case 'cliente': return '👥';
      default: return '👤';
    }
  };

  const getRolNombre = (rol) => {
    switch (rol) {
      case 'superadmin': return 'Super Admin';
      case 'admin': return 'Administrador';
      case 'tecnico': return 'Técnico';
      case 'cliente': return 'Cliente';
      default: return rol;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 md:p-6 shadow-soft border border-secondary-100 hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3 md:space-x-4">
          <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg md:text-xl shadow-lg">
            {usuario.nombre.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-heading font-semibold text-secondary-900 text-base md:text-lg truncate">
              {usuario.nombre}
            </h4>
            <p className="text-secondary-600 text-xs md:text-sm truncate">{usuario.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRolColor(usuario.rol)}`}>
                {getRolIcono(usuario.rol)} {getRolNombre(usuario.rol)}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                usuario.estaVerificado 
                  ? 'bg-success-100 text-success-800 border border-success-200' 
                  : 'bg-warning-100 text-warning-800 border border-warning-200'
              }`}>
                {usuario.estaVerificado ? '✅ Verificado' : '⏳ Pendiente'}
              </span>
              {usuario.ultimoInicioSesion && (
                <span className="text-secondary-500 text-xs">
                  📅 {new Date(usuario.ultimoInicioSesion).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="relative">
          {puedeEditar ? (
            <button
              onClick={() => setMostrarOpciones(!mostrarOpciones)}
              aria-expanded={mostrarOpciones}
              aria-haspopup="menu"
              disabled={actualizando || cambiandoRol}
              className="bg-primary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-primary-700 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2 text-sm md:text-base w-full sm:w-auto justify-center"
            >
              {cambiandoRol ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Cambiando...
                </>
              ) : (
                <>
                  <span>🔄</span>
                  Cambiar Rol
                </>
              )}
            </button>
          ) : (
            <span className="text-secondary-500 text-sm bg-secondary-100 px-3 py-2 rounded-lg inline-block">
              👀 Solo lectura
            </span>
          )}

          {/* Menú desplegable de roles */}
          {mostrarOpciones && puedeEditar && (
            <>
              {/* Overlay para cerrar al hacer click fuera */}
              <div 
                className="fixed inset-0 z-20"
                onClick={() => setMostrarOpciones(false)}
              />
              
              <div className="absolute right-0 top-12 md:top-14 bg-white border border-secondary-200 rounded-2xl shadow-xl z-30 min-w-48 md:min-w-56 animate-fade-in-up">
                <div className="p-3 md:p-4">
                  <div className="text-xs font-semibold text-secondary-500 px-2 py-1 mb-2">Cambiar rol a:</div>
                  {['admin', 'tecnico', 'cliente'].map(rol => (
                    <button
                      key={rol}
                      onClick={() => handleCambiarRol(rol)}
                      disabled={cambiandoRol}
                      className={`w-full text-left px-3 py-2 md:px-4 md:py-3 text-sm md:text-base hover:bg-secondary-50 rounded-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-between ${
                        usuario.rol === rol ? 'bg-primary-50 text-primary-700' : 'text-secondary-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{getRolIcono(rol)}</span>
                        <span>{getRolNombre(rol)}</span>
                      </div>
                      {usuario.rol === rol && <span className="text-primary-600 font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Información adicional */}
      <div className="mt-4 md:mt-6 pt-4 border-t border-secondary-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 text-xs md:text-sm text-secondary-600">
          <div className="bg-secondary-50 rounded-lg p-2 md:p-3">
            <strong className="text-secondary-700">🆔 ID:</strong> {usuario.id}
          </div>
          <div className="bg-secondary-50 rounded-lg p-2 md:p-3">
            <strong className="text-secondary-700">📅 Registrado:</strong> {new Date(usuario.createdAt).toLocaleDateString()}
          </div>
          <div className="bg-secondary-50 rounded-lg p-2 md:p-3">
            <strong className="text-secondary-700">🎯 Estado:</strong> 
            <span className={usuario.estaVerificado ? 'text-success-600 font-medium' : 'text-warning-700 font-medium'}>
              {usuario.estaVerificado ? ' Activo' : ' Pendiente'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}