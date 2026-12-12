import { useEffect, useState, useCallback, useMemo } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import Alerta from '../components/ui/Alerta';
import Buscador from '../components/ui/Buscador';
import EstadoVacio from '../components/ui/EstadoVacio';
import EsqueletoLista from '../components/ui/EsqueletoLista';
import DialogoConfirmacion from '../components/ui/DialogoConfirmacion';
import { useReportesStore } from '../stores/reportesStore';
import { usePlantasStore } from '../stores/plantasStore';
import { useAuthStore } from '../stores/authStore';
import { useConfirmacion } from '../hooks/useConfirmacion';
import { puedeAdministrar } from '../utils/roles';
import { puedeGestionarEstado } from '../domain/trabajos';
import ModalReporte from '../components/reportes/ModalReporte';
import TablaReportes from '../components/reportes/TablaReportes';
import { TIPOS_REPORTE } from '../domain/reportes';

const PERIODOS = [
  { valor: 'todos', etiqueta: 'Todas las fechas', dias: null },
  { valor: '30', etiqueta: 'Últimos 30 días', dias: 30 },
  { valor: '90', etiqueta: 'Últimos 3 meses', dias: 90 },
  { valor: '365', etiqueta: 'Último año', dias: 365 },
];

const diasDesde = (fecha, ahora) => (ahora - new Date(fecha)) / (24 * 60 * 60 * 1000);

export default function Reportes() {
  const { reportes, loading, error, obtenerReportes, descargarReporte, eliminarReporte } = useReportesStore();
  const { plantas, obtenerPlantas } = usePlantasStore();
  const { user } = useAuthStore();
  const { confirmar, dialogo } = useConfirmacion();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroPlanta, setFiltroPlanta] = useState('todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [periodo, setPeriodo] = useState('todos');
  const [refrescando, setRefrescando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');

  const cargar = useCallback(() => Promise.all([obtenerReportes(50), obtenerPlantas()]).catch(() => {}), [obtenerReportes, obtenerPlantas]);

  useEffect(() => { cargar(); }, [cargar]);

  const refrescar = async () => {
    setRefrescando(true);
    await cargar();
    setRefrescando(false);
  };

  const descargar = useCallback(async (id) => {
    try {
      await descargarReporte(id);
    } catch (e) {
      setErrorAccion(e.message || 'No se pudo descargar el reporte.');
    }
  }, [descargarReporte]);

  const eliminar = useCallback(async (id) => {
    const ok = await confirmar({
      titulo: '¿Eliminar este reporte?',
      mensaje: 'El PDF dejará de estar disponible para descargar. Esta acción no se puede deshacer.',
      accion: 'Eliminar reporte',
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarReporte(id);
      await obtenerReportes(50);
    } catch (e) {
      setErrorAccion(e.message || 'No se pudo eliminar el reporte.');
    }
  }, [confirmar, eliminarReporte, obtenerReportes]);

  const filtrados = useMemo(() => {
    const ahora = new Date();
    const dias = PERIODOS.find((p) => p.valor === periodo)?.dias;
    const texto = busqueda.trim().toLowerCase();
    return reportes
      .filter((r) => filtroPlanta === 'todas' || String(r.plantId) === String(filtroPlanta))
      .filter((r) => filtroTipo === 'todos' || r.tipo === filtroTipo)
      .filter((r) => !dias || (r.fecha && diasDesde(r.fecha, ahora) <= dias))
      .filter((r) => !texto || [r.titulo, r.descripcion, r.plantaNombre].some((c) => c?.toLowerCase().includes(texto)))
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }, [reportes, filtroPlanta, filtroTipo, periodo, busqueda]);

  const hayFiltros = busqueda !== '' || filtroPlanta !== 'todas' || filtroTipo !== 'todos' || periodo !== 'todos';
  const limpiar = () => { setBusqueda(''); setFiltroPlanta('todas'); setFiltroTipo('todos'); setPeriodo('todos'); };

  const puedeGenerar = puedeGestionarEstado(user);
  const ultimo = reportes.reduce((max, r) => (r.fecha && (!max || new Date(r.fecha) > new Date(max)) ? r.fecha : max), null);
  const haceDias = ultimo ? Math.max(0, Math.floor(diasDesde(ultimo, new Date()))) : null;
  const descripcion = reportes.length === 0
    ? 'Genera y descarga los reportes de tus plantas'
    : `${reportes.length} ${reportes.length === 1 ? 'reporte' : 'reportes'}${haceDias !== null ? ` · el último ${haceDias === 0 ? 'hoy' : haceDias === 1 ? 'ayer' : `hace ${haceDias} días`}` : ''}`;

  if (loading && reportes.length === 0) {
    return <EsqueletoLista etiqueta="Cargando reportes" />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <EncabezadoPagina
        titulo="Reportes"
        descripcion={descripcion}
        acciones={
          <>
            <button onClick={refrescar} disabled={refrescando} className="btn-secondary" aria-label="Actualizar lista">
              <svg aria-hidden="true" className={refrescando ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.6m14.8 2A8 8 0 0 0 4.6 9M4.6 9H9m11 11v-5h-.6m0 0a8 8 0 0 1-15.3-2m15.3 2H15" />
              </svg>
              <span className="lg:hidden">Actualizar</span>
            </button>
            {puedeGenerar && <button onClick={() => setModalAbierto(true)} className="btn-primary">+ Generar reporte</button>}
          </>
        }
      />

      {(error || errorAccion) && (
        <Alerta tipo="error" titulo="Algo falló con los reportes" detalle={errorAccion || error} onCerrar={() => setErrorAccion('')} />
      )}

      <section className="card overflow-hidden" aria-label="Lista de reportes">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
          <Buscador className="flex-1 lg:max-w-xs" valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por título" etiqueta="Buscar reportes" />
          <div className="grid grid-cols-2 gap-3 lg:flex">
            <select aria-label="Filtrar por planta" value={filtroPlanta} onChange={(e) => setFiltroPlanta(e.target.value)} className="input lg:w-44">
              <option value="todas">Todas las plantas</option>
              {plantas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            <select aria-label="Filtrar por tipo" value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} className="input lg:w-40">
              <option value="todos">Todos los tipos</option>
              {Object.entries(TIPOS_REPORTE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <select aria-label="Filtrar por fecha" value={periodo} onChange={(e) => setPeriodo(e.target.value)} className="input col-span-2 lg:w-44">
              {PERIODOS.map((p) => <option key={p.valor} value={p.valor}>{p.etiqueta}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3 text-sm text-secondary-500 lg:ml-auto">
            <span>{filtrados.length === reportes.length ? `${reportes.length} reportes` : `${filtrados.length} de ${reportes.length}`}</span>
            {hayFiltros && (
              <button type="button" onClick={limpiar} className="font-semibold text-primary-700 hover:text-primary-800">Limpiar filtros</button>
            )}
          </div>
        </div>

        {reportes.length === 0 ? (
          <EstadoVacio titulo="Aún no hay reportes" texto="Genera el primero para descargarlo en PDF y compartirlo con el cliente.">
            {puedeGenerar && <button onClick={() => setModalAbierto(true)} className="btn-primary">Generar reporte</button>}
          </EstadoVacio>
        ) : filtrados.length === 0 ? (
          <EstadoVacio titulo="No hay reportes con estos filtros" texto="Prueba con otra búsqueda, planta o fecha.">
            <button onClick={limpiar} className="btn-secondary">Limpiar filtros</button>
          </EstadoVacio>
        ) : (
          <TablaReportes
            reportes={filtrados}
            plantas={plantas}
            onDescargar={descargar}
            onEliminar={puedeAdministrar(user) ? eliminar : undefined}
          />
        )}
      </section>

      <ModalReporte isOpen={modalAbierto} onClose={() => { setModalAbierto(false); obtenerReportes(50).catch(() => {}); }} plantas={plantas} />
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
