import { useEffect } from 'react';
import { useMantenimientoStore } from '../../stores/mantenimientoStore';
import { usePlantasStore } from '../../stores/plantasStore';
import { useAuthStore } from '../../stores/authStore';
import BadgeTipo from '../dashboard/BadgeTipo';
import BadgeEstado from '../dashboard/BadgeEstado';
import { useDialogo } from '../../hooks/useDialogo';
import { useFormularioMantenimiento } from '../../hooks/useFormularioMantenimiento';
import { TIPOS_MANTENIMIENTO, ESTADOS_MANTENIMIENTO } from '../../domain/mantenimientos';
import { puedeGestionarEstado } from '../../domain/trabajos';
import SubidaFotos from '../trabajos/SubidaFotos';
import FormularioMateriales from '../trabajos/FormularioMateriales';
import ErrorCampo from '../ui/ErrorCampo';
import Spinner from '../ui/Spinner';

// Pregunta si se quiere descargar el PDF justo después de completar el mantenimiento
function ofrecerDescargaPDF(mantenimientoId, generarReportePDF) {
  setTimeout(() => {
    const descargarPDF = window.confirm(
      '✅ Mantenimiento completado exitosamente!\n\n' +
      '¿Deseas descargar el reporte PDF ahora?\n\n' +
      'El PDF incluirá:\n' +
      '• Información completa del mantenimiento\n' +
      '• Fotos antes/después del trabajo\n' +
      '• Materiales utilizados\n' +
      '• Resumen del trabajo realizado'
    );

    if (descargarPDF) {
      generarReportePDF(mantenimientoId);
    }
  }, 500);
}

export default function ModalMantenimiento({
  isOpen,
  onClose,
  mantenimiento,
  plantaPreSeleccionada,
  modoCompletar = false,
  onMantenimientoGuardado
}) {
  const { generarReportePDF } = useMantenimientoStore();
  const { plantas, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();

  const {
    formData,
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
  } = useFormularioMantenimiento({
    activo: isOpen,
    mantenimiento,
    plantaPreSeleccionada,
    modoCompletar,
    user,
    onGuardado: onMantenimientoGuardado,
    onCompletado: (id) => ofrecerDescargaPDF(id, generarReportePDF),
    onCerrar: onClose
  });

  useEffect(() => {
    if (isOpen) {
      obtenerPlantas(50);
    }
  }, [isOpen, obtenerPlantas]);

  // Foco atrapado, Escape para cerrar y foco devuelto al cerrar
  const dialogo = useDialogo(isOpen, handleClose);

  const handleSubmit = (e) => {
    e.preventDefault();
    guardar();
  };

  const esEdicion = !!mantenimiento;

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div
        {...dialogo.props}
        className="modal-panel max-w-4xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-secondary-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              modoCompletar ? 'bg-success-100' : 'bg-primary-100'
            }`}>
              <svg className={`w-5 h-5 ${
                modoCompletar ? 'text-success-600' : 'text-primary-600'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {modoCompletar ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                )}
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 id={dialogo.tituloId} className="text-xl font-bold text-secondary-900">
                {modoCompletar ? 'Completar Mantenimiento' : 
                 esEdicion ? 'Editar Mantenimiento' : 'Programar Mantenimiento'}
              </h2>
              <p className="text-sm text-secondary-500">
                {modoCompletar ? 'Documenta el trabajo realizado y materiales usados' : 
                 esEdicion ? 'Actualiza la información del mantenimiento' : 'Programa un nuevo mantenimiento para la infraestructura'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center text-secondary-500 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg transition-all duration-200"
            aria-label="Cerrar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 p-4 sm:p-6 space-y-6 overflow-y-auto">
          {/* Error general de submit */}
          {errors.submit && (
            <div className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-xl flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">{errors.submit}</span>
            </div>
          )}

          {/* ✅ SECCIÓN FOTOS ANTES (solo para nuevo mantenimiento o iniciar) */}
          {!modoCompletar && !esEdicion && (
            <div className="border border-secondary-200 rounded-xl p-4 bg-secondary-50">
              <SubidaFotos
                tipo="antes"
                onFotosChange={setFotosAntes}
                etiqueta="mantenimiento"
                devolverArchivos={false}
                fotosExistentes={[]}
              />
            </div>
          )}

          {/* Campo Planta */}
          <div className="space-y-2">
            <label htmlFor="plantId" className="block text-sm font-medium text-secondary-700">
              Infraestructura *
            </label>
            <select
              id="plantId"
              name="plantId"
              required
              value={formData.plantId}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 ${
                errors.plantId 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
            >
              <option value="">Seleccionar infraestructura...</option>
              {plantas.map((planta) => (
                <option key={planta.id} value={planta.id}>
                  {planta.nombre} - {planta.ubicacion}
                </option>
              ))}
            </select>
            <ErrorCampo mensaje={errors.plantId} />
          </div>

          {/* Campo Tipo */}
          <div className="space-y-2">
            <label htmlFor="tipo" className="block text-sm font-medium text-secondary-700">
              Tipo de Mantenimiento *
            </label>
            <div className="flex gap-3">
              <select
                id="tipo"
                name="tipo"
                required
                value={formData.tipo}
                onChange={handleChange}
                className="flex-1 px-4 py-3 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400"
              >
                {TIPOS_MANTENIMIENTO.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <BadgeTipo tipo={formData.tipo} />
            </div>
            <p className="text-xs text-secondary-500">
              {formData.tipo === 'preventivo'
                ? TIPOS_MANTENIMIENTO[0].ayuda
                : TIPOS_MANTENIMIENTO[1].ayuda}
            </p>
          </div>

          {/* Campo Fecha Programada */}
          <div className="space-y-2">
            <label htmlFor="fechaProgramada" className="block text-sm font-medium text-secondary-700">
              Fecha Programada *
            </label>
            <input
              type="date"
              id="fechaProgramada"
              name="fechaProgramada"
              required
              value={formData.fechaProgramada}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 ${
                errors.fechaProgramada 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
            />
            <ErrorCampo mensaje={errors.fechaProgramada} />
          </div>

          {/* Campo Descripción */}
          <div className="space-y-2">
            <label htmlFor="descripcion" className="block text-sm font-medium text-secondary-700">
              Descripción del Mantenimiento *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              required
              rows={4}
              value={formData.descripcion}
              onChange={handleChange}
              className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none ${
                errors.descripcion 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              placeholder="Describe en detalle las tareas de mantenimiento a realizar, herramientas necesarias y procedimientos..."
            />
            <ErrorCampo mensaje={errors.descripcion} />
            <div className="flex justify-between text-xs text-secondary-500">
              <span>Mínimo 10 caracteres</span>
              <span className={formData.descripcion.length < 10 ? 'text-error-500' : 'text-success-600'}>
                {formData.descripcion.length}/10
              </span>
            </div>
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
                  className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none ${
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
                  etiqueta="mantenimiento"
                  devolverArchivos={false}
                  fotosExistentes={[]}
                />
              </div>

              {/* Materiales Utilizados */}
              <div className="border border-secondary-200 rounded-xl p-4 bg-primary-50">
                <FormularioMateriales
                  onMaterialesChange={setMateriales}
                  campoNombre="material_nombre"
                  materialesIniciales={materiales}
                />
              </div>
            </>
          )}

          {/* Campo Estado (solo para admin/tecnico) */}
          {puedeGestionarEstado(user) && (
            <div className="space-y-2">
              <label htmlFor="estado" className="block text-sm font-medium text-secondary-700">
                Estado del Mantenimiento
              </label>
              <div className="flex gap-3">
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="flex-1 px-4 py-3 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400"
                >
                  {ESTADOS_MANTENIMIENTO.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <BadgeEstado estado={formData.estado} />
              </div>
              <p className="text-xs text-secondary-500">
                Solo administradores y técnicos pueden modificar el estado.
              </p>
            </div>
          )}

          {/* Información del usuario */}
          <div className="bg-secondary-50 rounded-xl p-4 border border-secondary-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-semibold">
                  {user?.nombre?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="text-sm">
                <p className="text-secondary-900 font-medium">{user?.nombre || 'Usuario'}</p>
                <p className="text-secondary-500 capitalize">{user?.rol || 'sin rol'}</p>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-6 py-3 text-sm font-medium text-secondary-700 hover:text-secondary-900 bg-white hover:bg-secondary-50 border border-secondary-300 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-3 text-sm font-medium text-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${
                modoCompletar 
                  ? 'bg-gradient-to-r from-success-600 to-success-700 hover:from-success-700 hover:to-success-800'
                  : 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800'
              }`}
            >
              {loading ? (
                <>
                  <Spinner />
                  Guardando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {modoCompletar ? 'Completar Mantenimiento' : 
                   esEdicion ? 'Actualizar' : 'Programar'} Mantenimiento
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}