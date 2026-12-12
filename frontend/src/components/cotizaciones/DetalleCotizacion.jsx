// Detalle de una cotización con las acciones que correspondan al rol y al estado
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCotizacionesStore } from '../../stores/cotizacionesStore';
import EstadoCotizacion from './EstadoCotizacion';
import TablaItems from './TablaItems';
import { useDialogo } from '../../hooks/useDialogo';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import DialogoConfirmacion from '../ui/DialogoConfirmacion';
import { formatearFecha } from './formato';

const botonBase = 'px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-50';

// soloLectura (técnico): sin acciones salvo el PDF
export default function DetalleCotizacion({ cotizacion, puedeCotizar, soloLectura = false, onCerrar, onEditar }) {
  const { enviarCotizacion, aprobarCotizacion, rechazarCotizacion, eliminarCotizacion, descargarPdf } = useCotizacionesStore();
  const [ocupado, setOcupado] = useState(false);
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState('');
  // Foco atrapado, Escape para cerrar y foco devuelto al cerrar
  const dialogo = useDialogo(Boolean(cotizacion), onCerrar);
  const { confirmar, dialogo: confirmacion } = useConfirmacion();

  if (!cotizacion) return null;
  const { estado } = cotizacion;

  const ejecutar = async (accion, mensajeOk) => {
    setOcupado(true);
    try {
      const r = await accion();
      toast[r?.emailEnviado === false ? 'error' : 'success'](r?.message || mensajeOk);
      return r;
    } catch (error) {
      toast.error(error.response?.data?.message || 'No se pudo completar la acción');
    } finally {
      setOcupado(false);
    }
  };

  const enviar = () => ejecutar(() => enviarCotizacion(cotizacion.id), 'Cotización enviada');
  const aprobar = async () => {
    const ok = await confirmar(puedeCotizar
      ? { titulo: '¿Registrar la aprobación del cliente?', mensaje: 'Se creará el trabajo pendiente.', accion: 'Registrar aprobación' }
      : { titulo: `¿Aprobar la cotización ${cotizacion.numero}?`, accion: 'Aprobar cotización' });
    if (!ok) return;
    ejecutar(() => aprobarCotizacion(cotizacion.id), 'Cotización aprobada');
  };
  const rechazar = async () => {
    await ejecutar(() => rechazarCotizacion(cotizacion.id, motivo), 'Cotización rechazada');
    setRechazando(false);
  };
  const eliminar = async () => {
    const ok = await confirmar({ titulo: `¿Eliminar la cotización ${cotizacion.numero}?`, mensaje: 'Esta acción no se puede deshacer.', accion: 'Eliminar cotización', peligro: true });
    if (!ok) return;
    const r = await ejecutar(() => eliminarCotizacion(cotizacion.id), 'Cotización eliminada');
    if (r) onCerrar();
  };
  const pdf = () => descargarPdf(cotizacion).catch(() => toast.error('No se pudo descargar el PDF'));

  const responde = estado === 'enviada' && !soloLectura;

  return (
    <div className="fixed inset-0 z-50 !m-0 flex items-start justify-center bg-black/50 p-4 overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div {...dialogo.props} className="bg-white rounded-2xl shadow-xl w-full max-w-3xl my-8">
        <div className="flex items-start justify-between px-6 py-4 border-b border-secondary-200">
          <div>
            <p className="text-sm text-secondary-500">{cotizacion.numero}</p>
            <h2 id={dialogo.tituloId} className="text-xl font-bold text-secondary-900 font-heading">{cotizacion.titulo}</h2>
          </div>
          <div className="flex items-center gap-3">
            <EstadoCotizacion estado={estado} />
            <button type="button" onClick={onCerrar} className="text-secondary-500 hover:text-secondary-600 text-2xl leading-none" aria-label="Cerrar">×</button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div><dt className="text-secondary-500 inline">Cliente: </dt><dd className="inline font-medium">{cotizacion.clienteNombre}{!cotizacion.clienteId && <span className="text-secondary-500"> (sin cuenta)</span>}</dd></div>
            <div><dt className="text-secondary-500 inline">Email: </dt><dd className="inline">{cotizacion.clienteEmail}</dd></div>
            <div><dt className="text-secondary-500 inline">Planta / sitio: </dt><dd className="inline">{cotizacion.plantaNombre}</dd></div>
            <div>
              <dt className="text-secondary-500 inline">Válida hasta: </dt>
              <dd className="inline">{cotizacion.fechaVencimiento ? formatearFecha(cotizacion.fechaVencimiento) : `${cotizacion.validezDias} días desde el envío`}</dd>
            </div>
            {puedeCotizar && (
              <div><dt className="text-secondary-500 inline">Al aprobarse crea: </dt><dd className="inline capitalize">{cotizacion.destino}{cotizacion.tipoMantenimiento ? ` ${cotizacion.tipoMantenimiento}` : ''}</dd></div>
            )}
            {cotizacion.fechaRespuesta && (
              <div><dt className="text-secondary-500 inline">Respondida: </dt><dd className="inline">{formatearFecha(cotizacion.fechaRespuesta)}{cotizacion.respuestaVia === 'link' ? ' (por link del correo)' : ''}</dd></div>
            )}
          </dl>

          {cotizacion.descripcion && <p className="text-sm text-secondary-700 whitespace-pre-line">{cotizacion.descripcion}</p>}

          <TablaItems cotizacion={cotizacion} />

          {cotizacion.condiciones && (
            <div className="text-sm">
              <p className="font-semibold text-secondary-800">Condiciones</p>
              <p className="text-secondary-700 whitespace-pre-line">{cotizacion.condiciones}</p>
            </div>
          )}

          {estado === 'rechazada' && cotizacion.motivoRechazo && (
            <div className="bg-error-50 text-error-600 px-4 py-3 rounded-lg text-sm">Motivo del rechazo: {cotizacion.motivoRechazo}</div>
          )}
          {estado === 'aprobada' && (
            <div className="bg-success-50 text-success-600 px-4 py-3 rounded-lg text-sm">
              Aprobada. Se creó {cotizacion.destino === 'mantenimiento'
                ? <>el mantenimiento #{cotizacion.mantenimientoId}{puedeCotizar && <> (<Link className="underline" to="/mantenimientos">ver mantenimientos</Link>)</>}</>
                : <>la incidencia #{cotizacion.incidenciaId} (<Link className="underline" to="/incidencias">ver incidencias</Link>)</>}.
              {puedeCotizar && ' Falta asignarle un técnico.'}
            </div>
          )}

          {rechazando && (
            <div className="space-y-2">
              <label htmlFor="cotizacion-motivo-rechazo" className="block text-sm font-medium text-secondary-700">Motivo del rechazo (opcional)</label>
              <textarea id="cotizacion-motivo-rechazo" value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={2000} className="block w-full px-3 py-2 border border-secondary-300 rounded-lg text-sm" />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setRechazando(false)} className={`${botonBase} border border-secondary-300 text-secondary-700`}>Cancelar</button>
                <button type="button" onClick={rechazar} disabled={ocupado} className={`${botonBase} bg-error-600 text-white hover:bg-error-500`}>Confirmar rechazo</button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 px-6 py-4 border-t border-secondary-200 bg-secondary-50 rounded-b-2xl">
          <button type="button" onClick={pdf} className={`${botonBase} border border-secondary-300 text-secondary-700 bg-white hover:bg-secondary-50`}>Descargar PDF</button>
          {puedeCotizar && estado !== 'aprobada' && (
            <button type="button" onClick={eliminar} disabled={ocupado} className={`${botonBase} border border-error-500/40 text-error-600 bg-white hover:bg-error-50`}>Eliminar</button>
          )}
          {puedeCotizar && estado === 'borrador' && (
            <button type="button" onClick={() => onEditar(cotizacion)} className={`${botonBase} border border-primary-600 text-primary-600 bg-white hover:bg-primary-50`}>Editar</button>
          )}
          {puedeCotizar && ['borrador', 'enviada', 'vencida'].includes(estado) && (
            <button type="button" onClick={enviar} disabled={ocupado} className={`${botonBase} bg-primary-600 text-white hover:bg-primary-700`}>
              {estado === 'borrador' ? 'Enviar al cliente' : 'Reenviar'}
            </button>
          )}
          {responde && !rechazando && (
            <>
              <button type="button" onClick={() => setRechazando(true)} disabled={ocupado} className={`${botonBase} border border-error-500/40 text-error-600 bg-white hover:bg-error-50`}>
                {puedeCotizar ? 'Registrar rechazo' : 'Rechazar'}
              </button>
              <button type="button" onClick={aprobar} disabled={ocupado} className={`${botonBase} bg-success-600 text-white hover:bg-success-500`}>
                {puedeCotizar ? 'Registrar aprobación' : 'Aprobar cotización'}
              </button>
            </>
          )}
        </div>
      </div>
      <DialogoConfirmacion {...confirmacion} />
    </div>
  );
}
