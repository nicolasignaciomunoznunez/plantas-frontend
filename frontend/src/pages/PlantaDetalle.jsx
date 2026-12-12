import { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePlantasStore } from '../stores/plantasStore';
import { useIncidenciasStore } from '../stores/incidenciasStore';
import { useMantenimientoStore } from '../stores/mantenimientoStore';
import { useAuthStore } from '../stores/authStore';
import { datosPlantaService } from '../services/datosPlantaService';
import { puedeGestionarEstado } from '../domain/trabajos';
import { elementosQueRequierenAtencion, proximosMantenimientos } from '../domain/dashboard';
import { ordenarMantenimientos, contarAtrasados } from '../domain/mantenimientos';
import { ordenarIncidencias } from '../domain/incidencias';
import ModalIncidencia from '../components/incidencias/ModalIncidencia';
import TablaIncidencias, { ListaIncidenciasMovil } from '../components/incidencias/TablaIncidencias';
import ModalMantenimiento from '../components/mantenimiento/ModalMantenimiento';
import ModalChecklist from '../components/mantenimiento/ModalChecklist';
import TablaMantenimientos from '../components/mantenimiento/TablaMantenimientos';
import RequiereAtencion from '../components/dashboard/RequiereAtencion';
import TarjetaEstadistica from '../components/ui/TarjetaEstadistica';
import PestanasFiltro from '../components/ui/PestanasFiltro';
import EstadoVacio from '../components/ui/EstadoVacio';
import MarcaEstado from '../components/ui/MarcaEstado';

const LECTURAS = [
  { campo: 'nivelLocal', etiqueta: 'Nivel del estanque', unidad: '%' },
  { campo: 'presion', etiqueta: 'Presión', unidad: 'psi' },
  { campo: 'turbidez', etiqueta: 'Turbidez', unidad: 'NTU' },
  { campo: 'cloro', etiqueta: 'Cloro', unidad: 'ppm' },
  { campo: 'energia', etiqueta: 'Consumo', unidad: 'kWh' },
];

const tieneValor = (v) => v !== null && v !== undefined && v !== '';
const formatearFechaHora = (v) => (v ? new Date(v).toLocaleString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');

// Estado de la planta a partir de su estado y sus incidencias abiertas
function estadoDePlanta(planta, incidenciasAbiertas) {
  if (planta.estado === 'inactiva') return { tono: 'neutral', etiqueta: 'Inactiva', texto: 'text-secondary-500' };
  if (incidenciasAbiertas.some((i) => i.prioridad === 'critica')) return { tono: 'error', etiqueta: 'Crítica', texto: 'text-error-700' };
  if (incidenciasAbiertas.length > 0 || planta.estado === 'mantenimiento') {
    return { tono: 'warning', etiqueta: planta.estado === 'mantenimiento' ? 'En mantenimiento' : 'Requiere atención', texto: 'text-warning-800' };
  }
  return { tono: 'success', etiqueta: 'Operativa', texto: 'text-success-700' };
}

function UltimasLecturas({ ultimo, error }) {
  return (
    <section aria-labelledby="titulo-lecturas">
      <div className="mb-3 flex items-baseline gap-3">
        <h2 id="titulo-lecturas" className="flex-1 text-base font-semibold text-secondary-900 font-sans">Últimas lecturas</h2>
        {ultimo?.timestamp && <span className="text-[13px] text-secondary-500">{formatearFechaHora(ultimo.timestamp)}</span>}
      </div>
      {error && <p className="mb-3 text-sm text-warning-800">{error}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {LECTURAS.map(({ campo, etiqueta, unidad }) => (
          <div key={campo} className="card px-4 py-3">
            <p className="text-[13px] text-secondary-600">{etiqueta}</p>
            {/* Sin datos se dice "Sin lecturas": un 0 parece una medición real */}
            {tieneValor(ultimo?.[campo]) ? (
              <p className="mt-1 text-lg font-semibold text-secondary-900 tabular-nums">{ultimo[campo]} <span className="text-sm font-normal text-secondary-500">{unidad}</span></p>
            ) : (
              <p className="mt-1 text-sm text-secondary-500">Sin lecturas</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function TablaLecturas({ datos }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-secondary-50 text-xs text-secondary-500">
          <tr>
            <th scope="col" className="text-left font-semibold px-5 py-2.5">Fecha</th>
            {LECTURAS.map((l) => (
              <th key={l.campo} scope="col" className="text-right font-semibold px-3 py-2.5 whitespace-nowrap">{l.etiqueta} ({l.unidad})</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {datos.map((d, i) => (
            <tr key={d.id || i}>
              <td className="px-5 py-2.5 whitespace-nowrap text-secondary-700">{formatearFechaHora(d.timestamp)}</td>
              {LECTURAS.map((l) => (
                <td key={l.campo} className="px-3 py-2.5 text-right tabular-nums text-secondary-900">{tieneValor(d[l.campo]) ? d[l.campo] : '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PlantaDetalle() {
  const { id } = useParams();
  const { plantaSeleccionada: planta, obtenerPlanta, loading } = usePlantasStore();
  const { incidencias, obtenerIncidenciasPlanta, cambiarEstadoIncidencia } = useIncidenciasStore();
  const { mantenimientos, obtenerMantenimientosPlanta, iniciarMantenimiento } = useMantenimientoStore();
  const { user } = useAuthStore();
  const puedeGestionar = puedeGestionarEstado(user);

  const [pestana, setPestana] = useState('resumen');
  const [datos, setDatos] = useState([]);
  const [errorDatos, setErrorDatos] = useState(null);
  const [modalIncidencia, setModalIncidencia] = useState(null); // { incidencia, modoCompletar } | 'nueva'
  const [modalMantenimiento, setModalMantenimiento] = useState(null); // { mantenimiento } | 'nuevo'
  const [checklistDe, setChecklistDe] = useState(null);

  const recargarIncidencias = useCallback(() => obtenerIncidenciasPlanta(id).catch(() => {}), [id, obtenerIncidenciasPlanta]);
  const recargarMantenimientos = useCallback(() => obtenerMantenimientosPlanta(id).catch(() => {}), [id, obtenerMantenimientosPlanta]);

  useEffect(() => {
    if (!id) return;
    obtenerPlanta(id).catch(() => {});
    recargarIncidencias();
    recargarMantenimientos();
    datosPlantaService.obtenerDatosPlanta(id, 50)
      .then((r) => setDatos(r.datos || []))
      .catch(() => setErrorDatos('No se pudieron cargar las lecturas. El servidor de datos no responde.'));
  }, [id, obtenerPlanta, recargarIncidencias, recargarMantenimientos]);

  const abiertas = useMemo(() => incidencias.filter((i) => i.estado !== 'resuelto'), [incidencias]);
  const incidenciasOrdenadas = useMemo(() => ordenarIncidencias(incidencias), [incidencias]);
  const mantenimientosOrdenados = useMemo(() => ordenarMantenimientos(mantenimientos), [mantenimientos]);
  const pendientes = mantenimientos.filter((m) => m.estado === 'pendiente' || m.estado === 'en_progreso');
  const atrasados = contarAtrasados(mantenimientos);
  const [proximo] = proximosMantenimientos(mantenimientos, new Date(), 1);
  const atencion = useMemo(() => elementosQueRequierenAtencion({ incidencias, mantenimientos }), [incidencias, mantenimientos]);

  if (loading && !planta) {
    return (
      <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Cargando planta">
        <div className="h-7 bg-secondary-200 rounded-lg w-56" />
        <div className="h-4 bg-secondary-200 rounded-lg w-80 max-w-full" />
        <div className="card h-64" />
      </div>
    );
  }

  if (!planta) {
    return (
      <div className="card">
        <EstadoVacio titulo="No encontramos esta infraestructura" texto="No existe o no tienes acceso a ella.">
          <Link to="/plantas" className="btn-secondary">Volver a Infraestructura</Link>
        </EstadoVacio>
      </div>
    );
  }

  const estado = estadoDePlanta(planta, abiertas);
  const criticas = abiertas.filter((i) => i.prioridad === 'critica').length;
  const nombre = (x) => ({ ...x, plantaNombre: x.plantaNombre || planta.nombre });

  const pestanas = [
    { valor: 'resumen', etiqueta: 'Resumen' },
    { valor: 'incidencias', etiqueta: 'Incidencias', conteo: incidencias.length },
    { valor: 'mantenimientos', etiqueta: 'Mantenimientos', conteo: mantenimientos.length },
    { valor: 'lecturas', etiqueta: 'Lecturas' },
  ];

  const propsIncidencias = {
    incidencias: incidenciasOrdenadas.map(nombre),
    puedeGestionar,
    onEditar: (incidencia) => setModalIncidencia({ incidencia }),
    onCompletar: (incidencia) => setModalIncidencia({ incidencia, modoCompletar: true }),
    onCambiarEstado: async (idIncidencia, nuevo) => {
      await cambiarEstadoIncidencia(idIncidencia, nuevo);
      recargarIncidencias();
    },
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <Link to="/plantas" className="text-sm font-semibold text-primary-700 hover:text-primary-800">← Infraestructura</Link>
        <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-secondary-900">{planta.nombre}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-secondary-500">
              <span className={`inline-flex items-center gap-1.5 font-semibold ${estado.texto}`}>
                <MarcaEstado tono={estado.tono} />{estado.etiqueta}
              </span>
              {planta.ubicacion && <span>· {planta.ubicacion}</span>}
              {planta.clienteNombre && <span>· {planta.clienteNombre}</span>}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            {puedeGestionar && (
              <button onClick={() => setModalMantenimiento('nuevo')} className="btn-secondary w-full sm:w-auto">Programar mantenimiento</button>
            )}
            <button onClick={() => setModalIncidencia('nueva')} className="btn-primary w-full sm:w-auto">Reportar incidencia</button>
          </div>
        </div>
      </div>

      <section className="card overflow-hidden" aria-label={`Detalle de ${planta.nombre}`}>
        <PestanasFiltro pestanas={pestanas} valor={pestana} onCambiar={setPestana} etiqueta="Secciones de la planta" />

        {pestana === 'resumen' && (
          <div className="space-y-5 p-4 sm:p-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <TarjetaEstadistica
                titulo="Incidencias abiertas"
                valor={abiertas.length}
                colorValor={criticas > 0 ? 'text-error-700' : undefined}
                nota={criticas > 0 ? `${criticas} crítica${criticas > 1 ? 's' : ''}` : 'Ninguna crítica'}
                onClick={() => setPestana('incidencias')}
              />
              <TarjetaEstadistica
                titulo="Mantenimientos pendientes"
                valor={pendientes.length}
                colorValor={atrasados > 0 ? 'text-warning-700' : undefined}
                nota={atrasados > 0 ? `${atrasados} atrasado${atrasados > 1 ? 's' : ''}` : 'Al día'}
                onClick={() => setPestana('mantenimientos')}
              />
              <TarjetaEstadistica
                titulo="Próximo mantenimiento"
                valor={proximo ? proximo.fecha.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) : '—'}
                nota={proximo ? proximo.descripcion : 'Nada programado'}
              />
              <TarjetaEstadistica
                titulo="Última lectura"
                valor={datos[0]?.timestamp ? new Date(datos[0].timestamp).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }) : '—'}
                nota={datos[0]?.timestamp ? new Date(datos[0].timestamp).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : 'Sin lecturas'}
                onClick={() => setPestana('lecturas')}
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <RequiereAtencion elementos={atencion} />
              </div>
              <section className="card px-4 py-4 sm:px-5" aria-labelledby="titulo-datos">
                <h2 id="titulo-datos" className="mb-3 text-base font-semibold text-secondary-900 font-sans">Datos de la planta</h2>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
                  <dt className="text-secondary-500">Ubicación</dt><dd className="text-secondary-900">{planta.ubicacion || '—'}</dd>
                  <dt className="text-secondary-500">Cliente</dt><dd className="text-secondary-900">{planta.clienteNombre || 'Sin asignar'}</dd>
                  {planta.capacidad && (<><dt className="text-secondary-500">Capacidad</dt><dd className="text-secondary-900">{planta.capacidad}</dd></>)}
                </dl>
              </section>
            </div>

            <UltimasLecturas ultimo={datos[0]} error={errorDatos} />
          </div>
        )}

        {pestana === 'incidencias' && (
          incidencias.length === 0 ? (
            <EstadoVacio titulo="Sin incidencias reportadas" texto="Cuando algo falle en esta planta, aparecerá aquí.">
              <button onClick={() => setModalIncidencia('nueva')} className="btn-primary">Reportar incidencia</button>
            </EstadoVacio>
          ) : (
            <>
              <div className="hidden lg:block"><TablaIncidencias {...propsIncidencias} /></div>
              <div className="lg:hidden"><ListaIncidenciasMovil {...propsIncidencias} /></div>
            </>
          )
        )}

        {pestana === 'mantenimientos' && (
          mantenimientos.length === 0 ? (
            <EstadoVacio titulo="Sin mantenimientos programados" texto="Programa el primero para esta planta.">
              {puedeGestionar && <button onClick={() => setModalMantenimiento('nuevo')} className="btn-primary">Programar mantenimiento</button>}
            </EstadoVacio>
          ) : (
            <TablaMantenimientos
              mantenimientos={mantenimientosOrdenados.map(nombre)}
              mostrarPlanta={false}
              puedeGestionar={puedeGestionar}
              onIniciar={async (m) => { await iniciarMantenimiento(m.id); await recargarMantenimientos(); }}
              onCompletar={(m) => setModalMantenimiento({ mantenimiento: m })}
              onEditar={(m) => setModalMantenimiento({ mantenimiento: m })}
              onChecklist={setChecklistDe}
            />
          )
        )}

        {pestana === 'lecturas' && (
          datos.length === 0 ? (
            <EstadoVacio titulo="Sin lecturas" texto={errorDatos || 'Esta planta todavía no envía datos de nivel, presión ni calidad del agua.'} />
          ) : (
            <TablaLecturas datos={datos.slice(0, 50)} />
          )
        )}
      </section>

      <ModalIncidencia
        isOpen={!!modalIncidencia}
        onClose={() => setModalIncidencia(null)}
        incidencia={modalIncidencia === 'nueva' ? null : modalIncidencia?.incidencia}
        modoCompletar={modalIncidencia?.modoCompletar || false}
        plantaPreSeleccionada={planta.id}
        onIncidenciaGuardada={recargarIncidencias}
      />

      <ModalMantenimiento
        isOpen={!!modalMantenimiento}
        onClose={() => setModalMantenimiento(null)}
        mantenimiento={modalMantenimiento === 'nuevo' ? null : modalMantenimiento?.mantenimiento}
        modoCompletar={modalMantenimiento?.mantenimiento?.estado === 'en_progreso'}
        plantaPreSeleccionada={planta.id}
        onMantenimientoGuardado={() => { setModalMantenimiento(null); recargarMantenimientos(); }}
      />

      <ModalChecklist mantenimiento={checklistDe} onCerrar={() => setChecklistDe(null)} />
    </div>
  );
}
