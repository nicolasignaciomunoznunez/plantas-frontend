// Solicitudes de cotización. Admin: preparar la cotización o descartar. Cliente: ver el estado de las suyas.
import toast from 'react-hot-toast';
import { useCotizacionesStore } from '../../stores/cotizacionesStore';
import { formatearFecha } from './formato';

const ESTADOS = {
  pendiente: { etiqueta: 'Pendiente', clase: 'bg-warning-50 text-warning-700' },
  cotizada: { etiqueta: 'Cotizada', clase: 'bg-success-50 text-success-600' },
  descartada: { etiqueta: 'Descartada', clase: 'bg-secondary-100 text-secondary-600' }
};

export default function ListaSolicitudes({ solicitudes, puedeCotizar, onPreparar }) {
  const { descartarSolicitud } = useCotizacionesStore();

  if (!solicitudes.length) return null;

  const descartar = async (solicitud) => {
    const motivo = window.prompt('¿Por qué la descartas? (opcional, el cliente lo verá)');
    if (motivo === null) return;
    try {
      await descartarSolicitud(solicitud.id, motivo);
      toast.success('Solicitud descartada');
    } catch (error) {
      toast.error(error.response?.data?.message || 'No se pudo descartar');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-secondary-100 overflow-hidden">
      <div className="px-5 py-3 border-b border-secondary-100">
        <h2 className="font-semibold text-secondary-900">{puedeCotizar ? 'Solicitudes de clientes' : 'Mis solicitudes'}</h2>
      </div>
      <ul className="divide-y divide-secondary-100">
        {solicitudes.map((s) => {
          const estado = ESTADOS[s.estado] || ESTADOS.pendiente;
          return (
            <li key={s.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-secondary-900">{s.titulo}</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${estado.clase}`}>{estado.etiqueta}</span>
                </div>
                <p className="text-sm text-secondary-600 mt-0.5">
                  {puedeCotizar && <>{s.clienteNombre} · </>}{s.plantaNombre} · {formatearFecha(s.createdAt)}
                  {s.cotizacionNumero && <> · Cotización {s.cotizacionNumero}</>}
                </p>
                <p className="text-sm text-secondary-700 mt-1 whitespace-pre-line line-clamp-3">{s.descripcion}</p>
                {s.estado === 'descartada' && s.motivoDescarte && (
                  <p className="text-sm text-secondary-500 mt-1">Motivo: {s.motivoDescarte}</p>
                )}
              </div>
              {puedeCotizar && s.estado === 'pendiente' && (
                <div className="flex gap-2 shrink-0">
                  <button type="button" onClick={() => descartar(s)} className="px-3 py-2 rounded-lg text-sm font-semibold border border-secondary-300 text-secondary-700 hover:bg-secondary-50">Descartar</button>
                  <button type="button" onClick={() => onPreparar(s)} className="px-3 py-2 rounded-lg text-sm font-semibold bg-primary-600 hover:bg-primary-700 text-white">Preparar cotización</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
