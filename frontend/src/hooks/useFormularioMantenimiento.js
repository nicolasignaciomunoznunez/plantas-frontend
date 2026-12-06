import { useState, useEffect, useCallback } from 'react';
import { useMantenimientoStore } from '../stores/mantenimientoStore';
import { crearFormularioMantenimiento, validarMantenimiento } from '../domain/mantenimientos';
import { esFormularioValido } from '../domain/trabajos';

/**
 * Estado y acciones del formulario de mantenimientos (programar, editar, iniciar y completar).
 * No depende del DOM: la vista decide cómo mostrar campos y confirmaciones.
 *
 * - `onGuardado()`: después de guardar con éxito (antes de cerrar).
 * - `onCompletado(mantenimientoId)`: al completar con éxito, por ejemplo para ofrecer el PDF.
 * - `onCerrar()`: al cerrar el formulario.
 */
export function useFormularioMantenimiento({ activo, mantenimiento, plantaPreSeleccionada, modoCompletar, user, onGuardado, onCompletado, onCerrar }) {
  const {
    crearMantenimiento,
    actualizarMantenimiento,
    completarMantenimiento,
    iniciarMantenimiento,
    subirFotosMantenimiento,
    loading
  } = useMantenimientoStore();

  const [formData, setFormData] = useState(() => crearFormularioMantenimiento(null, plantaPreSeleccionada));
  const [errors, setErrors] = useState({});
  const [fotosAntes, setFotosAntes] = useState([]);
  const [fotosDespues, setFotosDespues] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [resumenTrabajo, setResumenTrabajo] = useState('');

  const cerrar = useCallback(() => {
    setFotosAntes([]);
    setFotosDespues([]);
    setMateriales([]);
    setResumenTrabajo('');
    setErrors({});
    onCerrar?.();
  }, [onCerrar]);

  // Cargar el mantenimiento existente (o limpiar para uno nuevo) cada vez que se abre
  useEffect(() => {
    if (!activo) return;

    setFormData(crearFormularioMantenimiento(mantenimiento, plantaPreSeleccionada));
    if (mantenimiento && modoCompletar) {
      setResumenTrabajo(mantenimiento.descripcion || '');
      setMateriales(mantenimiento.materiales || []);
    }
    setErrors({});
  }, [mantenimiento, plantaPreSeleccionada, modoCompletar, activo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validar = () => {
    const nuevosErrores = validarMantenimiento(formData, { modoCompletar, resumenTrabajo });
    setErrors(nuevosErrores);
    return esFormularioValido(nuevosErrores);
  };

  const guardar = async () => {
    if (!validar()) return;

    try {
      if (modoCompletar && mantenimiento) {
        const resultado = await completarMantenimiento(mantenimiento.id, { resumenTrabajo, materiales });

        if (fotosDespues.length > 0) {
          await subirFotosMantenimiento(mantenimiento.id, fotosDespues, 'despues');
        }

        if (resultado.success) {
          onCompletado?.(mantenimiento.id);
        }
      } else if (mantenimiento && formData.estado === 'en_progreso') {
        await iniciarMantenimiento(mantenimiento.id);

        if (fotosAntes.length > 0) {
          await subirFotosMantenimiento(mantenimiento.id, fotosAntes, 'antes');
        }
      } else if (mantenimiento) {
        await actualizarMantenimiento(mantenimiento.id, {
          plantId: formData.plantId,
          tipo: formData.tipo,
          descripcion: formData.descripcion,
          fechaProgramada: formData.fechaProgramada,
          estado: formData.estado
        });
      } else {
        const resultado = await crearMantenimiento({
          plantId: formData.plantId,
          tipo: formData.tipo,
          descripcion: formData.descripcion,
          fechaProgramada: formData.fechaProgramada,
          estado: formData.estado,
          userId: user?.id
        });

        if (fotosAntes.length > 0 && resultado?.mantenimiento?.id) {
          await subirFotosMantenimiento(resultado.mantenimiento.id, fotosAntes, 'antes');
        }
      }

      onGuardado?.();
      cerrar();
    } catch (error) {
      console.error('Error al guardar mantenimiento:', error);
      setErrors(prev => ({
        ...prev,
        submit: error.response?.data?.message || 'Error al guardar el mantenimiento. Intenta nuevamente.'
      }));
    }
  };

  return {
    formData,
    handleChange,
    errors,
    loading,
    resumenTrabajo,
    setResumenTrabajo,
    materiales,
    setMateriales,
    setFotosAntes,
    setFotosDespues,
    guardar,
    cerrar
  };
}
