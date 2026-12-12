// Link del correo de cotización: #/cotizacion/:token. Sin login: el cliente revisa,
// descarga el PDF y aprueba o rechaza con un clic.
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cotizacionesService } from '../services/cotizacionesService';
import EstadoCotizacion from '../components/cotizaciones/EstadoCotizacion';
import TablaItems from '../components/cotizaciones/TablaItems';
import { formatearFecha } from '../components/cotizaciones/formato';
import { useConfirmacion } from '../hooks/useConfirmacion';
import DialogoConfirmacion from '../components/ui/DialogoConfirmacion';

const boton = 'px-5 py-3 rounded-xl font-semibold disabled:opacity-50 transition-colors';

export default function CotizacionPublica() {
  const { token } = useParams();
  const [cotizacion, setCotizacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const { confirmar, dialogo } = useConfirmacion();

  useEffect(() => {
    cotizacionesService.obtenerPublica(token)
      .then((r) => setCotizacion(r.cotizacion))
      .catch((e) => setError(e.response?.data?.message || 'No pudimos cargar la cotización.'))
      .finally(() => setCargando(false));
  }, [token]);

  const responder = async (accion) => {
    setOcupado(true);
    setAviso('');
    try {
      const r = await accion();
      setCotizacion(r.cotizacion);
      setAviso(r.message);
      setRechazando(false);
    } catch (e) {
      setAviso(e.response?.data?.message || 'No se pudo registrar tu respuesta. Intenta nuevamente.');
      // Si el estado cambió (p. ej. venció), recargar
      cotizacionesService.obtenerPublica(token).then((r) => setCotizacion(r.cotizacion)).catch(() => {});
    } finally {
      setOcupado(false);
    }
  };

  const aprobar = async () => {
    const ok = await confirmar({ titulo: '¿Apruebas esta cotización?', mensaje: 'Le avisaremos al equipo para coordinar el trabajo.', accion: 'Aprobar cotización' });
    if (!ok) return;
    responder(() => cotizacionesService.aprobarPublica(token));
  };
  const rechazar = () => responder(() => cotizacionesService.rechazarPublica(token, motivo));
  const pdf = () => cotizacionesService.descargarPdfPublica(token, cotizacion.numero).catch(() => setAviso('No se pudo descargar el PDF.'));

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-white py-10 px-4">
      <div className="mx-auto w-full max-w-3xl">
        <div className="text-center mb-6">
          <img src="/images/infraexpertlogotr.png" alt="InfraExpert" className="h-14 w-auto mx-auto" />
        </div>

        <div className="bg-white rounded-2xl shadow-soft border border-secondary-100 overflow-hidden">
          {cargando ? (
            <div className="p-10 text-center text-secondary-500">Cargando cotización…</div>
          ) : error ? (
            <div className="p-10 text-center">
              <h1 className="text-xl font-bold text-secondary-900 font-heading mb-2">Link no disponible</h1>
              <p className="text-secondary-600">{error}</p>
              <p className="text-secondary-500 text-sm mt-4">Si recibiste un correo más reciente, usa el link de ese correo.</p>
            </div>
          ) : (
            <>
              <div className="px-6 py-5 border-b border-secondary-200 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-secondary-500">Cotización {cotizacion.numero}</p>
                  <h1 className="text-2xl font-bold text-secondary-900 font-heading">{cotizacion.titulo}</h1>
                  <p className="text-sm text-secondary-600 mt-1">
                    Para {cotizacion.clienteNombre} · {cotizacion.plantaNombre}
                  </p>
                </div>
                <EstadoCotizacion estado={cotizacion.estado} />
              </div>

              <div className="px-6 py-5 space-y-5">
                {cotizacion.descripcion && <p className="text-secondary-700 whitespace-pre-line">{cotizacion.descripcion}</p>}
                <TablaItems cotizacion={cotizacion} />
                {cotizacion.condiciones && (
                  <div className="text-sm">
                    <p className="font-semibold text-secondary-800">Condiciones</p>
                    <p className="text-secondary-700 whitespace-pre-line">{cotizacion.condiciones}</p>
                  </div>
                )}
                <p className="text-sm text-secondary-500">
                  Emitida el {formatearFecha(cotizacion.fechaEnvio)}
                  {cotizacion.fechaVencimiento && <> · Válida hasta el {formatearFecha(cotizacion.fechaVencimiento)}</>}
                </p>

                {aviso && <div className="bg-primary-50 text-primary-700 px-4 py-3 rounded-lg">{aviso}</div>}
                {cotizacion.estado === 'aprobada' && !aviso && (
                  <div className="bg-success-50 text-success-600 px-4 py-3 rounded-lg">Aprobaste esta cotización el {formatearFecha(cotizacion.fechaRespuesta)}. Te contactaremos para coordinar el trabajo.</div>
                )}
                {cotizacion.estado === 'rechazada' && !aviso && (
                  <div className="bg-error-50 text-error-600 px-4 py-3 rounded-lg">Rechazaste esta cotización el {formatearFecha(cotizacion.fechaRespuesta)}.</div>
                )}
                {cotizacion.estado === 'vencida' && (
                  <div className="bg-warning-50 text-warning-700 px-4 py-3 rounded-lg">Esta cotización venció. Contáctanos para recibir una actualizada.</div>
                )}

                {rechazando && (
                  <div className="space-y-2">
                    <label htmlFor="cotizacion-publica-motivo" className="block text-sm font-medium text-secondary-700">¿Nos cuentas por qué? (opcional)</label>
                    <textarea id="cotizacion-publica-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} maxLength={2000} className="block w-full px-3 py-2 border border-secondary-300 rounded-lg" />
                  </div>
                )}
              </div>

              <div className="px-6 py-5 border-t border-secondary-200 bg-secondary-50 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <button type="button" onClick={pdf} className={`${boton} border border-secondary-300 bg-white text-secondary-700 hover:bg-secondary-50`}>Descargar PDF</button>
                {cotizacion.estado === 'enviada' && (rechazando ? (
                  <>
                    <button type="button" onClick={() => setRechazando(false)} className={`${boton} border border-secondary-300 bg-white text-secondary-700`}>Volver</button>
                    <button type="button" onClick={rechazar} disabled={ocupado} className={`${boton} bg-error-600 hover:bg-error-500 text-white`}>Confirmar rechazo</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setRechazando(true)} disabled={ocupado} className={`${boton} border border-error-500/40 bg-white text-error-600 hover:bg-error-50`}>Rechazar</button>
                    <button type="button" onClick={aprobar} disabled={ocupado} className={`${boton} bg-success-600 hover:bg-success-500 text-white`}>
                      {ocupado ? 'Enviando…' : 'Aprobar cotización'}
                    </button>
                  </>
                ))}
              </div>
            </>
          )}
        </div>
        <p className="text-center text-xs text-secondary-500 mt-6">InfraExpert · infraexpert.cl</p>
      </div>
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
