import { useState, useEffect } from 'react';
import { usePlantasStore } from '../../stores/plantasStore';
import { useAuthStore } from '../../stores/authStore';
import { clsx } from 'clsx';
import Modal, { PieModal } from '../ui/Modal';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

const ID_FORM = 'formulario-planta';

export default function ModalPlanta({ isOpen, onClose, planta }) {
  const { crearPlanta, actualizarPlanta, loading } = usePlantasStore();
  const { user } = useAuthStore();
  
  const [formData, setFormData] = useState({
    nombre: '',
    ubicacion: '',
    clienteId: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (planta) {
      setFormData({
        nombre: planta.nombre || '',
        ubicacion: planta.ubicacion || '',
        clienteId: planta.clienteId || user?.id || ''
      });
    } else {
      setFormData({
        nombre: '',
        ubicacion: '',
        clienteId: user?.id || ''
      });
    }
    setErrors({});
  }, [planta, user, isOpen]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (formData.nombre.trim().length < 3) {
      newErrors.nombre = 'El nombre debe tener al menos 3 caracteres';
    }
    
    if (!formData.ubicacion.trim()) {
      newErrors.ubicacion = 'La ubicación es requerida';
    } else if (formData.ubicacion.trim().length < 5) {
      newErrors.ubicacion = 'La ubicación debe tener al menos 5 caracteres';
    }
    
    // clienteId no se muestra: se completa con el usuario actual
    if (!formData.clienteId) {
      newErrors.submit = 'No se pudo identificar tu usuario. Vuelve a iniciar sesión.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      if (planta) {
        await actualizarPlanta(planta.id, formData);
      } else {
        await crearPlanta(formData);
      }
      onClose();
    } catch (error) {
      setErrors({ submit: error?.response?.data?.message || 'No se pudo guardar la infraestructura.' });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const esEdicion = !!planta;

  return (
    <Modal
      abierto={isOpen}
      onCerrar={onClose}
      titulo={esEdicion ? 'Editar infraestructura' : 'Nueva infraestructura'}
      subtitulo={esEdicion ? null : 'Agrega una planta o instalación para asignarle incidencias y mantenimientos.'}
      antetitulo={esEdicion ? `#${planta.id}` : null}
      ancho="sm"
      pie={
        <PieModal onCancelar={onClose} deshabilitado={loading}>
          <button type="submit" form={ID_FORM} disabled={loading} className="btn-primary">
            {loading ? <><Spinner /> Guardando...</> : esEdicion ? 'Guardar cambios' : 'Crear infraestructura'}
          </button>
        </PieModal>
      }
    >
      <form id={ID_FORM} onSubmit={handleSubmit} className="space-y-5">
        {errors.submit && (
          <div role="alert" className="rounded-lg border border-error-200 bg-error-50 p-3 text-sm text-error-700">
            {errors.submit}
          </div>
        )}
        <Campo id="nombre" etiqueta="Nombre" error={errors.nombre} ayuda="Cómo la reconoce el equipo. Mínimo 3 caracteres.">
          <input
            type="text"
            id="nombre"
            name="nombre"
            required
            value={formData.nombre}
            onChange={handleChange}
            className={clsx('input', errors.nombre && 'input-error')}
            placeholder="Ej.: Planta Principal Norte"
          />
        </Campo>
        <Campo id="ubicacion" etiqueta="Ubicación" error={errors.ubicacion} ayuda="Dirección y comuna, para que el técnico llegue sin dudas.">
          <input
            type="text"
            id="ubicacion"
            name="ubicacion"
            required
            value={formData.ubicacion}
            onChange={handleChange}
            className={clsx('input', errors.ubicacion && 'input-error')}
            placeholder="Ej.: Av. Principal 123, Coquimbo"
          />
        </Campo>
      </form>
    </Modal>
  );
}
