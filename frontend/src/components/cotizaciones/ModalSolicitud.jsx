// El cliente pide una cotización: elige la planta o sitio y describe el trabajo
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { plantasService } from '../../services/plantasService';
import { useCotizacionesStore } from '../../stores/cotizacionesStore';
import { useAuthStore } from '../../stores/authStore';

const inputClass = 'block w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white';
const labelClass = 'block text-sm font-medium text-secondary-700 mb-1';

export default function ModalSolicitud({ isOpen, onClose }) {
  const { user } = useAuthStore();
  const { crearSolicitud } = useCotizacionesStore();
  const [plantas, setPlantas] = useState([]);
  const [form, setForm] = useState({ plantId: '', titulo: '', descripcion: '' });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !user?.id) return;
    setForm({ plantId: '', titulo: '', descripcion: '' });
    setError('');
    plantasService.obtenerPlantasCliente(user.id)
      .then((r) => {
        const lista = r?.plantas || [];
        setPlantas(lista);
        if (lista.length === 1) setForm((f) => ({ ...f, plantId: String(lista[0].id) }));
      })
      .catch(() => setPlantas([]));
  }, [isOpen, user?.id]);

  useEffect(() => {
    const cerrarConEscape = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    document.addEventListener('keydown', cerrarConEscape);
    return () => document.removeEventListener('keydown', cerrarConEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.plantId) return setError('Selecciona la planta o sitio');
    setEnviando(true);
    try {
      const r = await crearSolicitud({ ...form, plantId: Number(form.plantId) });
      toast.success(r.message || 'Solicitud enviada');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo enviar la solicitud');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-200">
          <h2 className="text-xl font-bold text-secondary-900 font-heading">Solicitar cotización</h2>
          <button type="button" onClick={onClose} className="text-secondary-500 hover:text-secondary-600 text-2xl leading-none" aria-label="Cerrar">×</button>
        </div>
        <form onSubmit={enviar} className="px-6 py-5 space-y-4">
          <p className="text-sm text-secondary-600">Cuéntanos qué necesitas. Te enviaremos la cotización por correo y la podrás aprobar con un clic.</p>
          {error && <div className="bg-error-50 text-error-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <div>
            <label className={labelClass}>Planta o sitio *</label>
            <select name="plantId" value={form.plantId} onChange={cambiar} className={inputClass} required>
              <option value="">{plantas.length ? 'Selecciona…' : 'No tienes plantas asignadas'}</option>
              {plantas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>¿Qué trabajo necesitas? *</label>
            <input name="titulo" value={form.titulo} onChange={cambiar} className={inputClass} maxLength={500} required placeholder="Ej.: Cambio de bomba de agua" />
          </div>
          <div>
            <label className={labelClass}>Detalle *</label>
            <textarea name="descripcion" value={form.descripcion} onChange={cambiar} className={inputClass} rows={4} maxLength={5000} required placeholder="Describe el problema o el trabajo, dónde está y cualquier dato útil." />
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-secondary-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-secondary-300 text-secondary-700 hover:bg-secondary-50">Cancelar</button>
            <button type="submit" disabled={enviando} className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-semibold disabled:opacity-50">
              {enviando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
