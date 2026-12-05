import { useIncidenciasStore } from '../../stores/incidenciasStore';
import { useAuthStore } from '../../stores/authStore';
import { useFormularioIncidencia } from '../../hooks/useFormularioIncidencia';
import { usePlantasPermitidas } from '../../hooks/usePlantasPermitidas';
import { ESTADOS_INCIDENCIA } from '../../domain/incidencias';
import { puedeGestionarEstado } from '../../domain/trabajos';
import SubidaFotos from '../trabajos/SubidaFotos';
import FormularioMateriales from '../trabajos/FormularioMateriales';
import SelectorPlantaIncidencia from './SelectorPlantaIncidencia';
import ErrorCampo from '../ui/ErrorCampo';
import Spinner from '../ui/Spinner';
import { useDialogo } from '../../hooks/useDialogo';

// Pregunta si se quiere descargar el PDF justo después de completar la incidencia
function ofrecerDescargaPDF(incidenciaId, generarReportePDF) {
  setTimeout(() => {
    const descargarPDF = window.confirm(
      '✅ Incidencia completada exitosamente!\n\n' +
      '¿Deseas descargar el reporte PDF ahora?\n\n' +
      'El PDF incluirá:\n' +
      '• Información completa de la incidencia\n' +
      '• Fotos antes/después del trabajo\n' +
      '• Materiales utilizados\n' +
      '• Resumen del trabajo realizado'
    );

    if (descargarPDF) {
      generarReportePDF(incidenciaId).catch(() => {
        alert('No se pudo descargar el PDF. Inténtalo desde la lista de incidencias.');
      });
    }
  }, 500);
}

export default function ModalIncidencia({ isOpen, onClose, incidencia, plantaPreSeleccionada, modoCompletar = false, onIncidenciaGuardada }) {
  const { generarReportePDF } = useIncidenciasStore();
  const { user } = useAuthStore();

  const {
    formData,
    setCampo,
    handleChange,
    errors,
    loading,
    resumenTrabajo,
    setResumenTrabajo,
    materiales,
    setMateriales,
    setFotosAntes,
    setFotosDespues,
    guardar,
    cerrar: handleClose
  } = useFormularioIncidencia({
    incidencia,
    plantaPreSeleccionada,
    modoCompletar,
    onGuardada: onIncidenciaGuardada,
    onCompletada: (id) => ofrecerDescargaPDF(id, generarReportePDF),
    onCerrar: onClose
  });

  const { plantasPermitidas, cargandoPlantas } = usePlantasPermitidas({
    activo: isOpen,
    user,
    onPlantaUnica: (planta) => {
      if (!plantaPreSeleccionada && !incidencia) setCampo('plantId', planta.id);
    }
  });

  const dialogo = useDialogo(isOpen, handleClose);

  const handleSubmit = (e) => {
    e.preventDefault();
    guardar();
  };

  if (!isOpen) return null;

  const esEdicion = !!incidencia;

  return (
    <div className="modal-backdrop">
      <div
        {...dialogo.props}
        className="modal-panel max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start sm:items-center p-4 sm:p-6 border-b border-secondary-100 sticky top-0 bg-white">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 ${
              modoCompletar ? 'bg-success-100' : 'bg-error-100'
            }`}>
              <svg className={`w-4 h-4 sm:w-5 sm:h-5 ${
                modoCompletar ? 'text-success-600' : 'text-error-600'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {modoCompletar ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                )}
              </svg>
            </div>
            <div className="min-w-0">
              <h2 id={dialogo.tituloId} className="text-lg sm:text-xl font-bold text-secondary-900 truncate">
                {modoCompletar ? 'Completar Incidencia' : esEdicion ? 'Editar Incidencia' : 'Reportar Nueva Incidencia'}
              </h2>
              <p className="text-xs sm:text-sm text-secondary-500 hidden xs:block">
                {modoCompletar ? 'Documenta el trabajo realizado y materiales usados' : 
                 esEdicion ? 'Actualiza la información de la incidencia' : 'Completa los detalles del problema'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-secondary-500 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg transition-all duration-200 flex-shrink-0 ml-2"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* ✅ SECCIÓN FOTOS ANTES (solo para nueva incidencia) */}
          {!modoCompletar && !esEdicion && (
            <div className="border border-secondary-200 rounded-xl p-4 bg-secondary-50">
              <SubidaFotos
                tipo="antes"
                onFotosChange={setFotosAntes}
                fotosExistentes={[]}
              />
            </div>
          )}

          <SelectorPlantaIncidencia
            value={formData.plantId}
            onChange={handleChange}
            error={errors.plantId}
            plantas={plantasPermitidas}
            cargando={cargandoPlantas}
            esCliente={user?.rol === 'cliente'}
          />

          {/* Resto del formulario (mantener igual) */}
          {/* Campo Título */}
          <div className="space-y-2">
            <label htmlFor="titulo" className="block text-sm font-medium text-secondary-700">
              Título del Problema *
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              required
              value={formData.titulo}
              onChange={handleChange}
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                errors.titulo 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              placeholder="Ej: Bomba principal presentando fallos intermitentes"
            />
            <ErrorCampo mensaje={errors.titulo} />
          </div>

          {/* Campo Descripción */}
          <div className="space-y-2">
            <label htmlFor="descripcion" className="block text-sm font-medium text-secondary-700">
              Descripción Detallada *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              required
              rows={3}
              value={formData.descripcion}
              onChange={handleChange}
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none text-sm sm:text-base ${
                errors.descripcion 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              placeholder="Describe el problema en detalle..."
            />
            <ErrorCampo mensaje={errors.descripcion} />
            <p className="text-xs text-secondary-500">
              Mínimo 10 caracteres. Incluye todos los detalles relevantes para una atención eficiente.
            </p>
          </div>

          {/* ✅ SECCIÓN COMPLETAR TRABAJO */}
          {modoCompletar && (
            <>
              {/* Resumen del Trabajo */}
              <div className="space-y-2">
                <label htmlFor="resumenTrabajo" className="block text-sm font-medium text-secondary-700">
                  Resumen del Trabajo Realizado *
                </label>
                <textarea
                  id="resumenTrabajo"
                  name="resumenTrabajo"
                  required
                  rows={4}
                  value={resumenTrabajo}
                  onChange={(e) => setResumenTrabajo(e.target.value)}
                  className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none text-sm sm:text-base ${
                    errors.resumenTrabajo 
                      ? 'border-error-300 bg-error-50' 
                      : 'border-secondary-300 hover:border-secondary-400'
                  }`}
                  placeholder="Describe detalladamente el trabajo realizado, pasos seguidos, soluciones implementadas..."
                />
                <ErrorCampo mensaje={errors.resumenTrabajo} />
              </div>

              {/* Fotos Después */}
              <div className="border border-secondary-200 rounded-xl p-4 bg-success-50">
                <SubidaFotos
                  tipo="despues"
                  onFotosChange={setFotosDespues}
                  fotosExistentes={[]}
                />
              </div>

              {/* Materiales Utilizados */}
              <div className="border border-secondary-200 rounded-xl p-4 bg-primary-50">
                <FormularioMateriales
                  onMaterialesChange={setMateriales}
                  materialesIniciales={materiales}
                />
              </div>
            </>
          )}

          {/* Campo Estado (solo para admin/tecnico) */}
          {puedeGestionarEstado(user) && (
            <div className="space-y-2">
              <label htmlFor="estado" className="block text-sm font-medium text-secondary-700">
                Estado de la Incidencia
              </label>
              <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-3">
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400 text-sm sm:text-base"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="resuelto">Resuelto</option>
                </select>
                <span className={`px-3 py-2 rounded-lg text-sm font-medium border text-center xs:text-left ${ESTADOS_INCIDENCIA[formData.estado]?.color || ESTADOS_INCIDENCIA.pendiente.color}`}>
                  {ESTADOS_INCIDENCIA[formData.estado]?.label || 'Pendiente'}
                </span>
              </div>
              <p className="text-xs text-secondary-500">
                Solo administradores y técnicos pueden modificar el estado.
              </p>
            </div>
          )}

          {/* Información del usuario */}
          <div className="bg-secondary-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-secondary-200">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-semibold">
                  {user?.nombre?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="text-xs sm:text-sm min-w-0">
                <p className="text-secondary-900 font-medium truncate">{user?.nombre || 'Usuario'}</p>
                <p className="text-secondary-500 capitalize">{user?.rol || 'sin rol'}</p>
              </div>
            </div>
          </div>

          {/* Error al guardar (respuesta del backend o de red) */}
          {errors.submit && (
            <div role="alert" className="bg-error-50 border border-error-200 text-error-700 text-sm rounded-lg p-3">
              No se pudo guardar la incidencia: {errors.submit}
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium text-secondary-700 hover:text-secondary-900 bg-white hover:bg-secondary-50 border border-secondary-300 rounded-lg sm:rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-1 xs:flex-none"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || cargandoPlantas}
              className={`px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium text-white rounded-lg sm:rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center flex-1 xs:flex-none ${
                modoCompletar 
                  ? 'bg-gradient-to-r from-success-600 to-success-700 hover:from-success-700 hover:to-success-800'
                  : 'bg-gradient-to-r from-error-600 to-error-700 hover:from-error-700 hover:to-error-800'
              }`}
            >
              {loading ? (
                <>
                  <Spinner />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>
                    {modoCompletar ? 'Completar Incidencia' : 
                     esEdicion ? 'Actualizar Incidencia' : 'Reportar Incidencia'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}