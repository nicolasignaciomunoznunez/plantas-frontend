import { useState } from 'react';
import { plantasDisponiblesPara } from '../../../domain/asignaciones';

// Tarjeta de un usuario con sus plantas asignadas y las disponibles para asignar
export default function UsuarioAsignacion({ usuario, plantas, onAsignar, asignando, obtenerPlantasAsignadas }) {
  const [mostrarPlantas, setMostrarPlantas] = useState(false);

  // Plantas asignadas a este usuario (muchos-a-muchos)
  const plantasAsignadas = obtenerPlantasAsignadas(usuario.id, usuario.rol);

  // Plantas disponibles para asignar
  const plantasParaAsignar = plantasDisponiblesPara(plantas, plantasAsignadas);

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
              aria-expanded={mostrarPlantas}
          disabled={asignando}
          className="bg-primary-600 text-white px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold shadow-lg hover:bg-primary-700 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2 text-sm md:text-base w-full sm:w-auto"
        >
          <span aria-hidden="true">{mostrarPlantas ? '▲' : '▼'}</span>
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
