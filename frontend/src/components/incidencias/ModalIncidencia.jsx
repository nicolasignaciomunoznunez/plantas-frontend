import { clsx } from 'clsx';
import { useAuthStore } from '../../stores/authStore';
import { useFormularioIncidencia } from '../../hooks/useFormularioIncidencia';
import { usePlantasPermitidas } from '../../hooks/usePlantasPermitidas';
import { puedeGestionarEstado } from '../../domain/trabajos';
import SubidaFotos from '../trabajos/SubidaFotos';
import FormularioMateriales from '../trabajos/FormularioMateriales';
import SelectorPlantaIncidencia from './SelectorPlantaIncidencia';
import ConfirmacionIncidencia from './ConfirmacionIncidencia';
import { ESTADO_INCIDENCIA, PRIORIDAD_INCIDENCIA, formatearFecha } from './estilosIncidencia';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import OpcionesSegmentadas from '../ui/OpcionesSegmentadas';
import Spinner from '../ui/Spinner';

const ID_FORM = 'formulario-incidencia';

const OPCIONES_ESTADO = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_progreso', label: 'En progreso' },
  { value: 'resuelto', label: 'Resuelta' },
];

const Chip = ({ estilo }) => estilo ? (
  <span className={clsx('inline-block rounded-md px-2 py-0.5 text-xs font-semibold', estilo.chip)}>{estilo.etiqueta}</span>
) : null;

// Lo reportado, solo para leer, al completar la incidencia
function ResumenReportado({ incidencia }) {
  return (
    <aside aria-label="Lo reportado" className="space-y-4 text-sm lg:h-full lg:border-r lg:border-secondary-200 lg:bg-secondary-50 lg:px-6 lg:py-5">
      <div>
        <h3 className="text-base font-semibold text-secondary-900 font-sans">{incidencia.titulo}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip estilo={PRIORIDAD_INCIDENCIA[incidencia.prioridad]} />
          <Chip estilo={ESTADO_INCIDENCIA[incidencia.estado]} />
        </div>
      </div>
      {incidencia.descripcion && <p className="leading-relaxed text-secondary-600">{incidencia.descripcion}</p>}
      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs text-secondary-500">Reportada</dt>
          <dd className="font-medium text-secondary-900">{formatearFecha(incidencia.fechaReporte)}</dd>
        </div>
        {incidencia.reportadoPor && (
          <div>
            <dt className="text-xs text-secondary-500">Por</dt>
            <dd className="font-medium text-secondary-900">{incidencia.reportadoPor}</dd>
          </div>
        )}
      </dl>
    </aside>
  );
}

export default function ModalIncidencia({ isOpen, onClose, incidencia, plantaPreSeleccionada, modoCompletar = false, onIncidenciaGuardada }) {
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
    cerrar: handleClose,
    exito,
    descargandoPDF,
    descargarPDF
  } = useFormularioIncidencia({
    incidencia,
    plantaPreSeleccionada,
    modoCompletar,
    onGuardada: onIncidenciaGuardada,
    onCerrar: onClose
  });

  const { plantasPermitidas, cargandoPlantas } = usePlantasPermitidas({
    activo: isOpen,
    user,
    onPlantaUnica: (planta) => {
      if (!plantaPreSeleccionada && !incidencia) setCampo('plantId', planta.id);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    guardar();
  };

  const esEdicion = !!incidencia && !modoCompletar;
  const completando = modoCompletar && !!incidencia;
  const nombrePlanta = incidencia?.plantaNombre || (incidencia?.plantId ? `Planta ${incidencia.plantId}` : '');

  const titulo = completando ? 'Completar incidencia' : esEdicion ? 'Editar incidencia' : 'Reportar incidencia';
  const subtitulo = completando || esEdicion ? null : 'Cuéntanos qué falla y dónde. El equipo técnico recibe el aviso.';
  const antetitulo = incidencia ? `#${incidencia.id}${nombrePlanta ? ` · ${nombrePlanta}` : ''}` : null;
  const textoBoton = completando ? 'Marcar como resuelta' : esEdicion ? 'Guardar cambios' : 'Reportar incidencia';

  const pie = exito ? null : (
    <PieModal
      onCancelar={handleClose}
      deshabilitado={loading}
      nota={completando ? 'Después podrás descargar el reporte PDF.' : !esEdicion ? 'Se guardará como Pendiente.' : null}
    >
      <button type="submit" form={ID_FORM} disabled={loading || cargandoPlantas} className="btn-primary">
        {loading ? <><Spinner /> Guardando...</> : textoBoton}
      </button>
    </PieModal>
  );

  const errorEnvio = errors.submit && (
    <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">
      No se pudo guardar la incidencia: {errors.submit}
    </div>
  );

  return (
    <Modal
      abierto={isOpen}
      onCerrar={handleClose}
      titulo={titulo}
      subtitulo={subtitulo}
      antetitulo={antetitulo}
      ancho={completando ? 'xl' : 'md'}
      sinRelleno={completando && !exito}
      pie={pie}
    >
      {exito ? (
        <ConfirmacionIncidencia
          exito={exito}
          descargandoPDF={descargandoPDF}
          onDescargarPDF={descargarPDF}
          onCerrar={handleClose}
        />
      ) : completando ? (
        <form id={ID_FORM} onSubmit={handleSubmit} className="lg:grid lg:min-h-full lg:grid-cols-[300px_minmax(0,1fr)]">
          <div className="border-b border-secondary-200 px-4 py-5 sm:px-6 lg:border-b-0 lg:p-0">
            <ResumenReportado incidencia={incidencia} />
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
            <SubidaFotos tipo="despues" onFotosChange={setFotosDespues} fotosExistentes={[]} />
            <FormularioMateriales onMaterialesChange={setMateriales} materialesIniciales={materiales} />
          </div>
        </form>
      ) : (
        <form id={ID_FORM} onSubmit={handleSubmit} className="space-y-5">
          {errorEnvio}
          <SelectorPlantaIncidencia
            value={formData.plantId}
            onChange={handleChange}
            error={errors.plantId}
            plantas={plantasPermitidas}
            cargando={cargandoPlantas}
            esCliente={user?.rol === 'cliente'}
          />

          <Campo id="titulo" etiqueta="Título" error={errors.titulo}>
            <input
              type="text"
              id="titulo"
              name="titulo"
              required
              value={formData.titulo}
              onChange={handleChange}
              className={clsx('input', errors.titulo && 'input-error')}
              placeholder="Ej.: Bomba 1 no parte desde el tablero"
            />
          </Campo>

          <Campo
            id="descripcion"
            etiqueta="Descripción"
            error={errors.descripcion}
            ayuda="Qué pasa, desde cuándo y si afecta la operación. Mínimo 10 caracteres."
          >
            <textarea
              id="descripcion"
              name="descripcion"
              required
              rows={4}
              value={formData.descripcion}
              onChange={handleChange}
              className={clsx('input resize-none', errors.descripcion && 'input-error')}
              placeholder="Describe el problema"
            />
          </Campo>

          {/* El estado solo se cambia al editar; una incidencia nueva siempre parte Pendiente */}
          {esEdicion && puedeGestionarEstado(user) && (
            <OpcionesSegmentadas
              name="estado"
              etiqueta="Estado"
              opciones={OPCIONES_ESTADO}
              value={formData.estado}
              onChange={handleChange}
            />
          )}

          {!esEdicion && (
            <SubidaFotos tipo="antes" onFotosChange={setFotosAntes} fotosExistentes={[]} />
          )}
        </form>
      )}
    </Modal>
  );
}
