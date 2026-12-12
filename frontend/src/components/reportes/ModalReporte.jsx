import { useState } from 'react';
import { clsx } from 'clsx';
import { useReportesStore } from '../../stores/reportesStore';
import { useAuthStore } from '../../stores/authStore';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

const ID_FORM = 'formulario-reporte';

const TIPOS_REPORTE = [
  { value: 'general', label: 'General' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'incidencias', label: 'Incidencias' },
  { value: 'rendimiento', label: 'Rendimiento' },
  { value: 'calidad', label: 'Calidad del agua' },
];

const PERIODOS_REPORTE = [
  { value: 'diario', label: 'Diario' },
  { value: 'semanal', label: 'Semanal' },
  { value: 'mensual', label: 'Mensual' },
  { value: 'trimestral', label: 'Trimestral' },
  { value: 'anual', label: 'Anual' },
];

const FORMULARIO_VACIO = { plantId: '', tipo: 'general', descripcion: '', periodo: 'mensual', titulo: '' };

// Fecha de hoy en hora local (toISOString usa UTC y en Chile de noche da "mañana")
const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function ModalReporte({ isOpen, onClose, plantas }) {
  const { generarReporte, loading } = useReportesStore();
  const { user } = useAuthStore();

  const [formData, setFormData] = useState(FORMULARIO_VACIO);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleClose = () => {
    onClose();
    setFormData(FORMULARIO_VACIO);
    setErrors({});
  };

  const etiqueta = (lista, valor) => lista.find((o) => o.value === valor)?.label || valor;
  const tituloSugerido = `Reporte ${etiqueta(TIPOS_REPORTE, formData.tipo).toLowerCase()} ${etiqueta(PERIODOS_REPORTE, formData.periodo).toLowerCase()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.plantId) {
      setErrors({ plantId: 'Selecciona una infraestructura' });
      return;
    }

    try {
      // Crea el registro y luego descarga el PDF real con su id
      const response = await generarReporte({
        ...formData,
        generadoPor: user?.id,
        fecha: hoyLocal(),
        titulo: formData.titulo.trim() || tituloSugerido,
      });

      if (response.reporte?.id) {
        await useReportesStore.getState().descargarReporte(response.reporte.id);
      }

      handleClose();
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || error.message || 'No se pudo generar el reporte.' });
    }
  };

  return (
    <Modal
      abierto={isOpen}
      onCerrar={handleClose}
      titulo="Generar reporte"
      subtitulo="Se crea el PDF y se descarga al terminar."
      ancho="md"
      pie={
        <PieModal onCancelar={handleClose} deshabilitado={loading}>
          <button type="submit" form={ID_FORM} disabled={loading} className="btn-primary">
            {loading ? <><Spinner /> Generando...</> : 'Generar y descargar'}
          </button>
        </PieModal>
      }
    >
      <form id={ID_FORM} onSubmit={handleSubmit} className="space-y-5">
        {errors.submit && (
          <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">
            No se pudo generar el reporte: {errors.submit}
          </div>
        )}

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
            {plantas.map((planta) => (
              <option key={planta.id} value={planta.id}>
                {planta.nombre}{planta.ubicacion ? ` · ${planta.ubicacion}` : ''}
              </option>
            ))}
          </select>
        </Campo>

        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id="tipo" etiqueta="Tipo">
            <select id="tipo" name="tipo" value={formData.tipo} onChange={handleChange} className="input">
              {TIPOS_REPORTE.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Campo>
          <Campo id="periodo" etiqueta="Período">
            <select id="periodo" name="periodo" value={formData.periodo} onChange={handleChange} className="input">
              {PERIODOS_REPORTE.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Campo>
        </div>

        <Campo id="titulo" etiqueta="Título" opcional ayuda={`Si lo dejas vacío se llamará "${tituloSugerido}".`}>
          <input
            type="text"
            id="titulo"
            name="titulo"
            value={formData.titulo}
            onChange={handleChange}
            placeholder={tituloSugerido}
            className="input"
          />
        </Campo>

        <Campo id="descripcion" etiqueta="Notas" opcional ayuda="Observaciones que quieras incluir en el reporte.">
          <textarea
            id="descripcion"
            name="descripcion"
            rows={3}
            value={formData.descripcion}
            onChange={handleChange}
            className="input resize-none"
          />
        </Campo>
      </form>
    </Modal>
  );
}
