// Cotizaciones: el admin las crea y envía; el cliente ve las suyas y las aprueba;
// el técnico ve las enviadas de sus plantas en solo lectura
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useCotizacionesStore } from '../stores/cotizacionesStore';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import { puedeCotizar as calcularPuedeCotizar, veCotizacionesSoloLectura } from '../utils/roles';
import ModalCotizacion from '../components/cotizaciones/ModalCotizacion';
import DetalleCotizacion from '../components/cotizaciones/DetalleCotizacion';
import EstadoCotizacion from '../components/cotizaciones/EstadoCotizacion';
import ModalSolicitud from '../components/cotizaciones/ModalSolicitud';
import ListaSolicitudes from '../components/cotizaciones/ListaSolicitudes';
import { ESTADOS, formatearCLP, formatearFecha } from '../components/cotizaciones/formato';

export default function Cotizaciones() {
  const { cotizaciones, solicitudes, loading, error, obtenerCotizaciones, obtenerSolicitudes } = useCotizacionesStore();
  const { plantas, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();
  const puedeCotizar = calcularPuedeCotizar(user);
  const soloLectura = veCotizacionesSoloLectura(user);
  const esCliente = !puedeCotizar && !soloLectura;

  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [seleccionadaId, setSeleccionadaId] = useState(null);
  const [editando, setEditando] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [solicitudACotizar, setSolicitudACotizar] = useState(null);
  const [modalSolicitudAbierto, setModalSolicitudAbierto] = useState(false);

  const cargar = useCallback(() => obtenerCotizaciones({ estado: filtroEstado || undefined }).catch(() => {}), [obtenerCotizaciones, filtroEstado]);

  useEffect(() => { cargar(); }, [cargar]);
  // El técnico no ve solicitudes (el backend le responde 403)
  useEffect(() => {
    if (!soloLectura) obtenerSolicitudes().catch(() => {});
  }, [soloLectura, obtenerSolicitudes]);
  useEffect(() => {
    if (puedeCotizar) obtenerPlantas().catch(() => {});
  }, [puedeCotizar, obtenerPlantas]);

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return cotizaciones;
    return cotizaciones.filter((c) =>
      [c.numero, c.titulo, c.clienteNombre, c.plantaNombre].some((v) => String(v || '').toLowerCase().includes(texto))
    );
  }, [cotizaciones, busqueda]);

  const seleccionada = cotizaciones.find((c) => c.id === seleccionadaId) || null;

  const abrirNueva = () => { setEditando(null); setSolicitudACotizar(null); setModalAbierto(true); };
  const abrirEdicion = (cotizacion) => { setSeleccionadaId(null); setSolicitudACotizar(null); setEditando(cotizacion); setModalAbierto(true); };
  const prepararDesdeSolicitud = (solicitud) => { setEditando(null); setSolicitudACotizar(solicitud); setModalAbierto(true); };
  const cerrarModalSolicitud = useCallback(() => setModalSolicitudAbierto(false), []);

  // Admin: solo las pendientes (las atendidas ya están en la lista de cotizaciones). Cliente: todas las suyas.
  const solicitudesVisibles = puedeCotizar ? solicitudes.filter((s) => s.estado === 'pendiente') : solicitudes;
  const cerrarModal = useCallback(() => setModalAbierto(false), []);

  const pendientesDeRespuesta = cotizaciones.filter((c) => c.estado === 'enviada').length;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 font-heading">Cotizaciones</h1>
          <p className="text-secondary-600 text-sm">
            {puedeCotizar
              ? 'Crea cotizaciones, envíalas por correo y conviértelas en trabajos cuando el cliente las apruebe.'
              : soloLectura
                ? 'Cotizaciones enviadas a los clientes de tus plantas. Las aprobadas se convierten en incidencias o mantenimientos.'
                : pendientesDeRespuesta
                ? `Tienes ${pendientesDeRespuesta} cotización(es) esperando tu respuesta.`
                : 'Aquí verás las cotizaciones que te enviemos.'}
          </p>
        </div>
        {esCliente && (
          <button type="button" onClick={() => setModalSolicitudAbierto(true)} className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold shadow-sm">
            + Solicitar cotización
          </button>
        )}
        {puedeCotizar && (
          <button type="button" onClick={abrirNueva} className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold shadow-sm">
            + Nueva cotización
          </button>
        )}
      </div>

      {!soloLectura && <ListaSolicitudes solicitudes={solicitudesVisibles} puedeCotizar={puedeCotizar} onPreparar={prepararDesdeSolicitud} />}

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por número, título, cliente o planta"
          aria-label="Buscar cotizaciones"
          className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg text-sm bg-white"
        />
        <select aria-label="Filtrar por estado" value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className="px-3 py-2 border border-secondary-300 rounded-lg text-sm bg-white">
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS)
            .filter(([estado]) => puedeCotizar || estado !== 'borrador')
            .map(([estado, { etiqueta }]) => <option key={estado} value={estado}>{etiqueta}</option>)}
        </select>
      </div>

      {error && <div className="bg-error-50 text-error-600 px-4 py-3 rounded-lg text-sm">{error}</div>}

      <div className="card overflow-hidden">
        {loading && !cotizaciones.length ? (
          <div className="p-10 text-center text-secondary-500">Cargando…</div>
        ) : !filtradas.length ? (
          <div className="p-10 text-center text-secondary-500">No hay cotizaciones{filtroEstado || busqueda ? ' con ese filtro' : ''}.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-secondary-50 text-secondary-600">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Número</th>
                  <th className="px-4 py-3 text-left font-semibold">Trabajo</th>
                  {!esCliente && <th className="px-4 py-3 text-left font-semibold">Cliente</th>}
                  <th className="px-4 py-3 text-left font-semibold">Planta / sitio</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                  <th className="px-4 py-3 text-left font-semibold">Estado</th>
                  <th className="px-4 py-3 text-left font-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {filtradas.map((c) => (
                  <tr key={c.id} onClick={() => setSeleccionadaId(c.id)} className="hover:bg-primary-50/50 cursor-pointer">
                    <td className="px-4 py-3 font-medium text-secondary-900 whitespace-nowrap">{c.numero}</td>
                    <td className="px-4 py-3">{c.titulo}</td>
                    {!esCliente && <td className="px-4 py-3">{c.clienteNombre}</td>}
                    <td className="px-4 py-3">{c.plantaNombre}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap font-medium">{formatearCLP(c.total)}</td>
                    <td className="px-4 py-3"><EstadoCotizacion estado={c.estado} /></td>
                    <td className="px-4 py-3 whitespace-nowrap text-secondary-600">{formatearFecha(c.fechaEnvio || c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {seleccionada && (
        <DetalleCotizacion
          cotizacion={seleccionada}
          puedeCotizar={puedeCotizar}
          soloLectura={soloLectura}
          onCerrar={() => setSeleccionadaId(null)}
          onEditar={abrirEdicion}
        />
      )}

      {puedeCotizar && (
        <ModalCotizacion isOpen={modalAbierto} onClose={cerrarModal} plantas={plantas || []} cotizacion={editando} solicitud={solicitudACotizar} />
      )}
      {esCliente && <ModalSolicitud isOpen={modalSolicitudAbierto} onClose={cerrarModalSolicitud} />}
    </div>
  );
}
