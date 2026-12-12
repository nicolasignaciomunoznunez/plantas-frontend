import { useEffect } from 'react';
import { clsx } from 'clsx';
import { useMantenimientoStore } from '../../stores/mantenimientoStore';
import { usePlantasStore } from '../../stores/plantasStore';
import { useAuthStore } from '../../stores/authStore';
import { useFormularioMantenimiento } from '../../hooks/useFormularioMantenimiento';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { TIPOS_MANTENIMIENTO, ESTADOS_MANTENIMIENTO, parsearFechaLocal } from '../../domain/mantenimientos';
import { puedeGestionarEstado } from '../../domain/trabajos';
import SubidaFotos from '../trabajos/SubidaFotos';
import FormularioMateriales from '../trabajos/FormularioMateriales';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import OpcionesSegmentadas from '../ui/OpcionesSegmentadas';
import DialogoConfirmacion from '../ui/DialogoConfirmacion';
import Spinner from '../ui/Spinner';

const ID_FORM = 'formulario-mantenimiento';

// Fecha de hoy en hora local (toISOString usa UTC y en Chile de noche da "mañana")
const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatearFecha = (fecha) => {
  const d = typeof fecha === 'string' ? parsearFechaLocal(fecha) : fecha ? new Date(fecha) : null;
  return d && !isNaN(d) ? d.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
};

// Lo programado, solo para leer, al completar el mantenimiento
function ResumenProgramado({ mantenimiento }) {
  const tipo = TIPOS_MANTENIMIENTO.find((t) => t.value === mantenimiento.tipo);
  return (
    <aside aria-label="Lo programado" className="space-y-4 text-sm lg:h-full lg:border-r lg:border-secondary-200 lg:bg-secondary-50 lg:px-6 lg:py-5">
      {tipo && (
        <span className="inline-block rounded-md bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-800">{tipo.label}</span>
      )}
      {mantenimiento.descripcion && <p className="leading-relaxed text-secondary-600">{mantenimiento.descripcion}</p>}
      <dl>
        <dt className="text-xs text-secondary-500">Programado para</dt>
        <dd className="font-medium text-secondary-900">{formatearFecha(mantenimiento.fechaProgramada)}</dd>
      </dl>
    </aside>
  );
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
  const { confirmar, dialogo: dialogoPDF } = useConfirmacion();

  // Después de completar, ofrece descargar el reporte (el modal ya se cerró; el diálogo queda)
  const ofrecerDescargaPDF = async (id) => {
    const descargar = await confirmar({
      titulo: 'Mantenimiento completado',
      mensaje: 'El reporte PDF incluye el trabajo realizado, las fotos y los materiales. ¿Quieres descargarlo ahora?',
      accion: 'Descargar PDF',
      cancelar: 'Ahora no',
    });
    if (descargar) generarReportePDF(id);
  };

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
    onCompletado: ofrecerDescargaPDF,
    onCerrar: onClose
  });

  useEffect(() => {
    if (isOpen) {
      obtenerPlantas(50);
    }
  }, [isOpen, obtenerPlantas]);

  const handleSubmit = (e) => {
    e.preventDefault();
    guardar();
  };

  const completando = modoCompletar && !!mantenimiento;
  const esEdicion = !!mantenimiento && !modoCompletar;
  const planta = plantas.find((p) => String(p.id) === String(mantenimiento?.plantId || formData.plantId));
  const nombrePlanta = mantenimiento?.plantaNombre || planta?.nombre || '';

  const titulo = completando ? 'Completar mantenimiento' : esEdicion ? 'Editar mantenimiento' : 'Programar mantenimiento';
  const subtitulo = completando || esEdicion ? null : 'Elige la infraestructura, el tipo y la fecha.';
  const antetitulo = mantenimiento ? `#${mantenimiento.id}${nombrePlanta ? ` · ${nombrePlanta}` : ''}` : null;
  const textoBoton = completando ? 'Marcar como completado' : esEdicion ? 'Guardar cambios' : 'Programar mantenimiento';
  const tipoActual = TIPOS_MANTENIMIENTO.find((t) => t.value === formData.tipo);

  const pie = (
    <PieModal
      onCancelar={handleClose}
      deshabilitado={loading}
      nota={completando ? 'Después podrás descargar el reporte PDF.' : !esEdicion ? 'Se guardará como Pendiente.' : null}
    >
      <button type="submit" form={ID_FORM} disabled={loading} className="btn-primary">
        {loading ? <><Spinner /> Guardando...</> : textoBoton}
      </button>
    </PieModal>
  );

  const errorEnvio = errors.submit && (
    <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">
      {errors.submit}
    </div>
  );

  return (
    <>
      <Modal
        abierto={isOpen}
        onCerrar={handleClose}
        titulo={titulo}
        subtitulo={subtitulo}
        antetitulo={antetitulo}
        ancho={completando ? 'xl' : 'md'}
        sinRelleno={completando}
        pie={pie}
      >
        {completando ? (
          <form id={ID_FORM} onSubmit={handleSubmit} className="lg:grid lg:min-h-full lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="border-b border-secondary-200 px-4 py-5 sm:px-6 lg:border-b-0 lg:p-0">
              <ResumenProgramado mantenimiento={mantenimiento} />
            </div>
            <div className="space-y-5 px-4 py-5 sm:px-6">
              {errorEnvio}
              <Campo id="resumenTrabajo" etiqueta="Trabajo realizado" error={errors.resumenTrabajo} ayuda="Aparece en el reporte PDF que recibe el cliente.">
                <textarea
                  id="resumenTrabajo"
                  name="resumenTrabajo"
                  required
                  rows={4}
                  value={resumenTrabajo}
                  onChange={(e) => setResumenTrabajo(e.target.value)}
                  className={clsx('input resize-none', errors.resumenTrabajo && 'input-error')}
                  placeholder="Qué se revisó, qué se cambió y cómo quedó funcionando"
                />
              </Campo>
              <SubidaFotos tipo="despues" onFotosChange={setFotosDespues} etiqueta="mantenimiento" devolverArchivos={false} fotosExistentes={[]} />
              <FormularioMateriales onMaterialesChange={setMateriales} campoNombre="material_nombre" materialesIniciales={materiales} />
            </div>
          </form>
        ) : (
          <form id={ID_FORM} onSubmit={handleSubmit} className="space-y-5">
            {errorEnvio}
            <Campo id="plantId" etiqueta="Infraestructura" error={errors.plantId}>
              <select
                id="plantId"
                name="plantId"
                required
                value={formData.plantId}
                onChange={handleChange}
                className={clsx('input', errors.plantId && 'input-error')}
              >
                <option value="">Elige una infraestructura</option>
                {plantas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}{p.ubicacion ? ` · ${p.ubicacion}` : ''}
                  </option>
                ))}
              </select>
            </Campo>

            <div className="grid gap-5 sm:grid-cols-2">
              <OpcionesSegmentadas
                name="tipo"
                etiqueta="Tipo"
                opciones={TIPOS_MANTENIMIENTO}
                value={formData.tipo}
                onChange={handleChange}
                ayuda={tipoActual?.ayuda}
              />
              <Campo id="fechaProgramada" etiqueta="Fecha programada" error={errors.fechaProgramada}>
                <input
                  type="date"
                  id="fechaProgramada"
                  name="fechaProgramada"
                  required
                  value={formData.fechaProgramada}
                  onChange={handleChange}
                  min={hoyLocal()}
                  className={clsx('input', errors.fechaProgramada && 'input-error')}
                />
              </Campo>
            </div>

            <Campo
              id="descripcion"
              etiqueta="Qué se hará"
              error={errors.descripcion}
              ayuda="Tareas, herramientas o repuestos necesarios. Mínimo 10 caracteres."
            >
              <textarea
                id="descripcion"
                name="descripcion"
                required
                rows={4}
                value={formData.descripcion}
                onChange={handleChange}
                className={clsx('input resize-none', errors.descripcion && 'input-error')}
                placeholder="Ej.: Cambio de filtros y revisión de presión en bombas 1 y 2"
              />
            </Campo>

            {/* El estado solo se cambia al editar; uno nuevo siempre parte Pendiente */}
            {esEdicion && puedeGestionarEstado(user) && (
              <OpcionesSegmentadas
                name="estado"
                etiqueta="Estado"
                opciones={ESTADOS_MANTENIMIENTO}
                value={formData.estado}
                onChange={handleChange}
              />
            )}

            {!esEdicion && (
              <SubidaFotos tipo="antes" onFotosChange={setFotosAntes} etiqueta="mantenimiento" devolverArchivos={false} fotosExistentes={[]} />
            )}
          </form>
        )}
      </Modal>
      <DialogoConfirmacion {...dialogoPDF} />
    </>
  );
}
