import { useState } from 'react';

// Tarjeta de una infraestructura con los técnicos y clientes asignados
export default function PlantaAsignacion({ planta, plantaCompleta, onAsignar, asignando }) {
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
