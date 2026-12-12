// Crear o editar (en borrador) una cotización
import { useEffect, useMemo, useState } from 'react';
import { plantasService } from '../../services/plantasService';
import { useCotizacionesStore } from '../../stores/cotizacionesStore';
import { calcularTotales, formatearCLP, TASA_IVA } from './formato';
import { useDialogo } from '../../hooks/useDialogo';

const ITEM_VACIO = { descripcion: '', cantidad: 1, unidad: 'un', precio_unitario: '' };

// solicitud: pedido del cliente que se está cotizando (rellena planta, cliente y texto)
const estadoInicial = (cotizacion, solicitud = null) => solicitud ? {
  ...estadoInicial(null),
  plantId: String(solicitud.plantId),
  clienteId: String(solicitud.clienteId),
  titulo: solicitud.titulo,
  descripcion: solicitud.descripcion
} : ({
  plantId: cotizacion?.plantId ? String(cotizacion.plantId) : '',
  tipoCliente: cotizacion && !cotizacion.clienteId ? 'externo' : 'cuenta',
  clienteId: cotizacion?.clienteId ? String(cotizacion.clienteId) : '',
  clienteNombre: cotizacion && !cotizacion.clienteId ? cotizacion.clienteNombre : '',
  clienteEmail: cotizacion && !cotizacion.clienteId ? cotizacion.clienteEmail : '',
  titulo: cotizacion?.titulo || '',
  descripcion: cotizacion?.descripcion || '',
  condiciones: cotizacion?.condiciones || '',
  destino: cotizacion?.destino || 'incidencia',
  tipoMantenimiento: cotizacion?.tipoMantenimiento || 'correctivo',
  validezDias: cotizacion?.validezDias || 15,
  items: cotizacion?.items?.length
    ? cotizacion.items.map(({ descripcion, cantidad, unidad, precio_unitario }) => ({ descripcion, cantidad, unidad, precio_unitario }))
    : [{ ...ITEM_VACIO }]
});

const inputClass = 'block w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white';
const labelClass = 'block text-sm font-medium text-secondary-700 mb-1';

export default function ModalCotizacion({ isOpen, onClose, plantas, cotizacion = null, solicitud = null }) {
  const { crearCotizacion, actualizarCotizacion, obtenerSolicitudes } = useCotizacionesStore();
  const [form, setForm] = useState(() => estadoInicial(cotizacion, solicitud));
  const [clientes, setClientes] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setForm(estadoInicial(cotizacion, solicitud));
      setError('');
    }
  }, [isOpen, cotizacion, solicitud]);

  // Clientes con cuenta asignados a la planta elegida
  useEffect(() => {
    if (!form.plantId) {
      setClientes([]);
      return;
    }
    let cancelado = false;
    plantasService.obtenerPlantaCompleta(form.plantId)
      .then((r) => { if (!cancelado) setClientes(r?.planta?.clientes || []); })
      .catch(() => { if (!cancelado) setClientes([]); });
    return () => { cancelado = true; };
  }, [form.plantId]);

  // Foco atrapado, Escape para cerrar y foco devuelto al cerrar
  const dialogo = useDialogo(isOpen, onClose);

  const totales = useMemo(() => calcularTotales(form.items), [form.items]);

  if (!isOpen) return null;

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value, ...(name === 'plantId' ? { clienteId: '' } : {}) }));
  };

  const cambiarItem = (i, campo, valor) => {
    setForm((f) => ({ ...f, items: f.items.map((item, j) => (j === i ? { ...item, [campo]: valor } : item)) }));
  };
  const agregarItem = () => setForm((f) => ({ ...f, items: [...f.items, { ...ITEM_VACIO }] }));
  const quitarItem = (i) => setForm((f) => ({ ...f, items: f.items.filter((_, j) => j !== i) }));

  const enviarFormulario = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.plantId) return setError('Selecciona la planta o sitio');
    if (form.tipoCliente === 'cuenta' && !form.clienteId) return setError('Selecciona el cliente o elige "Sin cuenta"');
    if (!form.items.length) return setError('Agrega al menos un ítem');

    const datos = {
      plantId: Number(form.plantId),
      titulo: form.titulo,
      descripcion: form.descripcion,
      condiciones: form.condiciones,
      destino: form.destino,
      tipoMantenimiento: form.destino === 'mantenimiento' ? form.tipoMantenimiento : null,
      validezDias: Number(form.validezDias),
      items: form.items.map((item) => ({
        descripcion: item.descripcion,
        cantidad: Number(item.cantidad),
        unidad: item.unidad,
        precio_unitario: Math.round(Number(item.precio_unitario))
      })),
      ...(form.tipoCliente === 'cuenta'
        ? { clienteId: Number(form.clienteId) }
        : { clienteId: null, clienteNombre: form.clienteNombre, clienteEmail: form.clienteEmail })
    };

    setGuardando(true);
    try {
      if (cotizacion) await actualizarCotizacion(cotizacion.id, datos);
      else {
        await crearCotizacion(solicitud ? { ...datos, solicitudId: solicitud.id } : datos);
        if (solicitud) obtenerSolicitudes().catch(() => {});
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar la cotización');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 !m-0 flex items-start justify-center bg-black/50 p-4 overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div {...dialogo.props} className="bg-white rounded-2xl shadow-xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-200">
          <h2 id={dialogo.tituloId} className="text-xl font-bold text-secondary-900 font-heading">
            {cotizacion ? `Editar ${cotizacion.numero}` : solicitud ? 'Cotizar solicitud del cliente' : 'Nueva cotización'}
          </h2>
          <button type="button" onClick={onClose} className="text-secondary-500 hover:text-secondary-600 text-2xl leading-none" aria-label="Cerrar">×</button>
        </div>

        <form onSubmit={enviarFormulario} className="px-6 py-5 space-y-5">
          {error && <div className="bg-error-50 border border-error-500/30 text-error-600 px-4 py-3 rounded-lg text-sm">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cotizacion-planta" className={labelClass}>Planta o sitio *</label>
              <select id="cotizacion-planta" name="plantId" value={form.plantId} onChange={cambiar} className={inputClass} required>
                <option value="">Selecciona…</option>
                {plantas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
            <div>
              <p id="cotizacion-cliente" className={labelClass}>Cliente *</p>
              <div role="radiogroup" aria-labelledby="cotizacion-cliente" className="flex gap-4 text-sm mb-2">
                <label className="flex items-center gap-1.5">
                  <input type="radio" name="tipoCliente" value="cuenta" checked={form.tipoCliente === 'cuenta'} onChange={cambiar} /> Con cuenta
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="radio" name="tipoCliente" value="externo" checked={form.tipoCliente === 'externo'} onChange={cambiar} /> Sin cuenta
                </label>
              </div>
              {form.tipoCliente === 'cuenta' ? (
                <select aria-label="Cliente con cuenta" name="clienteId" value={form.clienteId} onChange={cambiar} className={inputClass} disabled={!form.plantId}>
                  <option value="">{form.plantId ? (clientes.length ? 'Selecciona…' : 'Esta planta no tiene clientes') : 'Elige primero la planta'}</option>
                  {clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>)}
                </select>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  <input aria-label="Nombre del cliente" name="clienteNombre" value={form.clienteNombre} onChange={cambiar} className={inputClass} placeholder="Nombre" required />
                  <input aria-label="Email del cliente" name="clienteEmail" type="email" value={form.clienteEmail} onChange={cambiar} className={inputClass} placeholder="email@ejemplo.cl" required />
                </div>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="cotizacion-titulo" className={labelClass}>Título *</label>
            <input id="cotizacion-titulo" name="titulo" value={form.titulo} onChange={cambiar} className={inputClass} maxLength={500} required placeholder="Ej.: Cambio de bomba de impulsión" />
          </div>
          <div>
            <label htmlFor="cotizacion-descripcion" className={labelClass}>Descripción</label>
            <textarea id="cotizacion-descripcion" name="descripcion" value={form.descripcion} onChange={cambiar} className={inputClass} rows={2} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-secondary-700">Ítems (precios netos, sin IVA) *</p>
              <button type="button" onClick={agregarItem} className="text-sm font-medium text-primary-600 hover:text-primary-700">+ Agregar ítem</button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className={`${inputClass} col-span-12 sm:col-span-5`} placeholder="Descripción" aria-label={`Descripción del ítem ${i + 1}`} value={item.descripcion} onChange={(e) => cambiarItem(i, 'descripcion', e.target.value)} required maxLength={500} />
                  <input className={`${inputClass} col-span-3 sm:col-span-2`} type="number" min="0.01" step="0.01" placeholder="Cant." aria-label={`Cantidad del ítem ${i + 1}`} value={item.cantidad} onChange={(e) => cambiarItem(i, 'cantidad', e.target.value)} required />
                  <input className={`${inputClass} col-span-3 sm:col-span-1`} placeholder="Ud." aria-label={`Unidad del ítem ${i + 1}`} value={item.unidad} onChange={(e) => cambiarItem(i, 'unidad', e.target.value)} required maxLength={100} />
                  <input className={`${inputClass} col-span-5 sm:col-span-3`} type="number" min="0" step="1" placeholder="Precio unitario $" aria-label={`Precio unitario del ítem ${i + 1}`} value={item.precio_unitario} onChange={(e) => cambiarItem(i, 'precio_unitario', e.target.value)} required />
                  <button type="button" onClick={() => quitarItem(i)} disabled={form.items.length === 1} className="col-span-1 text-error-500 hover:text-error-600 disabled:opacity-30 text-lg" aria-label={`Quitar ítem ${i + 1}`}>×</button>
                </div>
              ))}
            </div>
            <div className="mt-3 ml-auto max-w-xs text-sm space-y-1">
              <div className="flex justify-between"><span className="text-secondary-600">Neto</span><span>{formatearCLP(totales.neto)}</span></div>
              <div className="flex justify-between"><span className="text-secondary-600">IVA ({TASA_IVA}%)</span><span>{formatearCLP(totales.iva)}</span></div>
              <div className="flex justify-between font-bold text-secondary-900 border-t border-secondary-200 pt-1"><span>Total</span><span>{formatearCLP(totales.total)}</span></div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cotizacion-destino" className={labelClass}>Al aprobarse, crear</label>
              <select id="cotizacion-destino" name="destino" value={form.destino} onChange={cambiar} className={inputClass}>
                <option value="incidencia">Incidencia</option>
                <option value="mantenimiento">Mantenimiento</option>
              </select>
            </div>
            {form.destino === 'mantenimiento' && (
              <div>
                <label htmlFor="cotizacion-tipo-mantenimiento" className={labelClass}>Tipo de mantenimiento</label>
                <select id="cotizacion-tipo-mantenimiento" name="tipoMantenimiento" value={form.tipoMantenimiento} onChange={cambiar} className={inputClass}>
                  <option value="correctivo">Correctivo</option>
                  <option value="preventivo">Preventivo</option>
                </select>
              </div>
            )}
            <div>
              <label htmlFor="cotizacion-validez" className={labelClass}>Validez (días)</label>
              <input id="cotizacion-validez" name="validezDias" type="number" min="1" max="365" value={form.validezDias} onChange={cambiar} className={inputClass} required />
            </div>
          </div>

          <div>
            <label htmlFor="cotizacion-condiciones" className={labelClass}>Condiciones (pago, garantía, plazos)</label>
            <textarea id="cotizacion-condiciones" name="condiciones" value={form.condiciones} onChange={cambiar} className={inputClass} rows={2} placeholder="Ej.: 50% al aprobar y 50% al terminar. Garantía de 6 meses." />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-secondary-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-secondary-300 text-secondary-700 hover:bg-secondary-50">Cancelar</button>
            <button type="submit" disabled={guardando} className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold disabled:opacity-50">
              {guardando ? 'Guardando…' : cotizacion ? 'Guardar cambios' : 'Guardar borrador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
