// components/mantenimiento/ListaMantenimientosPrincipal.jsx
import { useState } from 'react';
import { useMantenimientoStore } from '../../stores/mantenimientoStore';
import { useAuthStore } from '../../stores/authStore';
import BadgeEstado from '../dashboard/BadgeEstado';

// Tailwind necesita los nombres de clase completos: no se pueden armar con ${color}.
const COLOR_BARRA = {
  yellow: 'bg-warning-500',
  blue: 'bg-primary-500',
  green: 'bg-success-500',
  red: 'bg-error-500',
  gray: 'bg-secondary-400',
};
import BadgeTipo from '../dashboard/BadgeTipo';

export default function ListaMantenimientosPrincipal({ 
  mantenimientos, 
  onEditarMantenimiento,
  onIniciarMantenimiento,
  onCompletarMantenimiento,
  onGenerarPDF,
  loading 
}) {
  const { cambiarEstadoMantenimiento, generarReportePDF } = useMantenimientoStore();
  const { user } = useAuthStore();
  const [mantenimientoActualizando, setMantenimientoActualizando] = useState(null);
  const [pdfGenerando, setPdfGenerando] = useState(null);

  const handleCambiarEstado = async (id, nuevoEstado) => {
    setMantenimientoActualizando(id);
    try {
      await cambiarEstadoMantenimiento(id, nuevoEstado);
    } catch (error) {
      console.error('Error al cambiar estado:', error);
    } finally {
      setMantenimientoActualizando(null);
    }
  };

  // ✅ NUEVO: Handler para generar PDF
  const handleGenerarPDF = async (mantenimientoId) => {
    setPdfGenerando(mantenimientoId);
    try {
      await generarReportePDF(mantenimientoId);
    } catch (error) {
      console.error('Error al generar PDF:', error);
    } finally {
      setPdfGenerando(null);
    }
  };

  // ✅ NUEVO: Handler para iniciar mantenimiento con fotos
  const handleIniciarMantenimiento = async (mantenimiento) => {
    setMantenimientoActualizando(mantenimiento.id);
    try {
      await onIniciarMantenimiento(mantenimiento);
    } catch (error) {
      console.error('Error al iniciar mantenimiento:', error);
    } finally {
      setMantenimientoActualizando(null);
    }
  };

  // ✅ NUEVO: Handler para completar mantenimiento
  const handleCompletarMantenimiento = (mantenimiento) => {
    onCompletarMantenimiento(mantenimiento);
  };

  // Agrupar mantenimientos por estado
  const mantenimientosPendientes = mantenimientos.filter(m => m.estado === 'pendiente');
  const mantenimientosEnProgreso = mantenimientos.filter(m => m.estado === 'en_progreso');
  const mantenimientosCompletados = mantenimientos.filter(m => m.estado === 'completado');

  const renderSeccionMantenimientos = (mantenimientos, titulo, descripcion, color = 'gray') => {
    if (mantenimientos.length === 0) return null;

    return (
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-2 h-8 rounded-full ${COLOR_BARRA[color] || COLOR_BARRA.gray}`}></div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h4 className="text-lg font-semibold text-secondary-900">{titulo}</h4>
              <span className="px-2.5 py-1 bg-secondary-100 text-secondary-700 text-xs font-medium rounded-full border border-secondary-200 whitespace-nowrap">
                {mantenimientos.length} {mantenimientos.length === 1 ? 'mantenimiento' : 'mantenimientos'}
              </span>
            </div>
            <p className="text-sm text-secondary-500 mt-1">{descripcion}</p>
          </div>
        </div>
        
        <div className="space-y-3">
          {mantenimientos.map((mantenimiento) => {
            const estaActualizando = mantenimientoActualizando === mantenimiento.id;
            const estaGenerandoPDF = pdfGenerando === mantenimiento.id;
            const puedeGestionar = user?.rol === 'superadmin' || user?.rol === 'admin' || user?.rol === 'tecnico';

            return (
              <div 
                key={mantenimiento.id} 
                className={`bg-white rounded-xl p-4 shadow-sm border border-secondary-100 transition-all duration-300 ${
                  estaActualizando ? 'opacity-50 pointer-events-none' : 'hover:shadow-md hover:border-secondary-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <BadgeTipo tipo={mantenimiento.tipo} />
                      <BadgeEstado estado={mantenimiento.estado} />
                      
                      {/* ✅ NUEVO: Indicador de fotos y materiales */}
                      {mantenimiento.fotos && mantenimiento.fotos.length > 0 && (
                        <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded-full border border-primary-200 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {mantenimiento.fotos.length}
                        </span>
                      )}
                      
                      {mantenimiento.materiales && mantenimiento.materiales.length > 0 && (
                        <span className="px-2 py-1 bg-success-100 text-success-700 text-xs font-medium rounded-full border border-success-200 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          {mantenimiento.materiales.length}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-secondary-900 font-medium text-sm mb-2">{mantenimiento.descripcion}</p>
                    
                    <div className="flex items-center gap-4 text-xs text-secondary-600">
                      <div className="flex items-center gap-1.5">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span>Infraestructura: {mantenimiento.plantaNombre || `ID: ${mantenimiento.plantId}`}</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Programado: {new Date(mantenimiento.fechaProgramada).toLocaleDateString()}</span>
                      </div>
                      
                      {mantenimiento.fechaRealizada && (
                        <div className="flex items-center gap-1.5">
                          <svg className="w-4 h-4 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Realizado: {new Date(mantenimiento.fechaRealizada).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {puedeGestionar && (
                    <div className="flex space-x-2 ml-4">
                      {/* ✅ NUEVO: Botón para generar PDF (solo para completados) */}
                      {mantenimiento.estado === 'completado' && (
                        <button
                          onClick={() => handleGenerarPDF(mantenimiento.id)}
                          disabled={estaGenerandoPDF}
                          className="p-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-all duration-200"
                          title="Generar reporte PDF"
                        >
                          {estaGenerandoPDF ? (
                            <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                        </button>
                      )}
                      
                      <button
                        onClick={() => onEditarMantenimiento(mantenimiento)}
                        className="p-2 text-secondary-600 hover:text-secondary-700 hover:bg-secondary-50 rounded-lg transition-all duration-200"
                        title="Editar mantenimiento"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {/* ✅ ACTUALIZADO: Controles de estado mejorados */}
                {puedeGestionar && (mantenimiento.estado === 'pendiente' || mantenimiento.estado === 'en_progreso') && (
                  <div className="flex space-x-2 mt-3 pt-3 border-t border-secondary-100">
                    {mantenimiento.estado === 'pendiente' && (
                      <button
                        onClick={() => handleIniciarMantenimiento(mantenimiento)}
                        disabled={estaActualizando}
                        className="px-3 py-2.5 sm:py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {estaActualizando ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        )}
                        Iniciar Mantenimiento
                      </button>
                    )}
                    {mantenimiento.estado === 'en_progreso' && (
                      <button
                        onClick={() => handleCompletarMantenimiento(mantenimiento)}
                        disabled={estaActualizando}
                        className="px-3 py-2.5 sm:py-1.5 bg-success-600 hover:bg-success-700 text-white text-xs font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {estaActualizando ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        Completar Mantenimiento
                      </button>
                    )}
                  </div>
                )}

                {/* ✅ NUEVO: Información adicional para mantenimientos completados */}
                {mantenimiento.estado === 'completado' && (
                  <div className="mt-3 pt-3 border-t border-secondary-100">
                    <div className="flex items-center justify-between text-xs text-secondary-600">
                      <div className="flex items-center gap-4">
                        {mantenimiento.fotos && mantenimiento.fotos.length > 0 && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {mantenimiento.fotos.length} fotos
                          </span>
                        )}
                        {mantenimiento.materiales && mantenimiento.materiales.length > 0 && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            {mantenimiento.materiales.length} materiales
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleGenerarPDF(mantenimiento.id)}
                        disabled={estaGenerandoPDF}
                        className="text-primary-600 hover:text-primary-700 text-xs font-medium flex items-center gap-1"
                      >
                        {estaGenerandoPDF ? (
                          <>
                            <div className="w-3 h-3 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                            Generando...
                          </>
                        ) : (
                          <>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Descargar PDF
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading && mantenimientos.length === 0) {
    return (
      <div className="animate-pulse space-y-4 p-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-secondary-100">
            <div className="h-4 bg-secondary-200 rounded w-1/4 mb-3"></div>
            <div className="h-3 bg-secondary-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-secondary-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6">
      {mantenimientos.length === 0 && !loading ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-secondary-100">
          <div className="w-16 h-16 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="text-secondary-600 font-medium">No hay mantenimientos programados</p>
          <p className="text-sm text-secondary-500 mt-1">Programa el primer mantenimiento del sistema</p>
        </div>
      ) : (
        <div className="space-y-6">
          {renderSeccionMantenimientos(
            mantenimientosPendientes,
            'Pendientes de Inicio',
            'Mantenimientos programados que requieren atención',
            'yellow'
          )}

          {renderSeccionMantenimientos(
            mantenimientosEnProgreso,
            'En Progreso',
            'Mantenimientos actualmente en ejecución',
            'blue'
          )}

          {renderSeccionMantenimientos(
            mantenimientosCompletados,
            'Completados',
            'Mantenimientos finalizados exitosamente',
            'green'
          )}
        </div>
      )}
    </div>
  );
}