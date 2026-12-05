import { useState, useEffect } from 'react';
import { useIncidenciasStore } from '../stores/incidenciasStore';
import { crearFormularioIncidencia, validarIncidencia } from '../domain/incidencias';
import { esFormularioValido } from '../domain/trabajos';

/**
 * Estado y acciones del formulario de incidencias (crear, editar y completar).
 * No depende del DOM: la vista decide cómo mostrar campos y confirmaciones.
 *
 * - `onGuardada()`: después de guardar con éxito (antes de cerrar).
 * - `onCompletada(incidenciaId)`: cuando se completa una incidencia con éxito,
 *   por ejemplo para ofrecer descargar el PDF.
 * - `onCerrar()`: al cerrar el formulario.
 */
export function useFormularioIncidencia({ incidencia, plantaPreSeleccionada, modoCompletar, onGuardada, onCompletada, onCerrar }) {
  const {
    crearIncidencia,
    actualizarIncidencia,
    completarIncidencia,
    subirFotosIncidencia,
    loading
  } = useIncidenciasStore();

  const [formData, setFormData] = useState(() => crearFormularioIncidencia(null, plantaPreSeleccionada));
  const [errors, setErrors] = useState({});
  const [fotosAntes, setFotosAntes] = useState([]);
  const [fotosDespues, setFotosDespues] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [resumenTrabajo, setResumenTrabajo] = useState('');

  // Cargar datos de la incidencia existente (o limpiar para una nueva)
  useEffect(() => {
    setFormData(crearFormularioIncidencia(incidencia, plantaPreSeleccionada));
    if (incidencia && modoCompletar) {
      setResumenTrabajo(incidencia.resumenTrabajo || '');
      setMateriales(incidencia.materiales || []);
    }
    setErrors({});
  }, [incidencia, plantaPreSeleccionada, modoCompletar]);

  const setCampo = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpiar el error del campo cuando el usuario empieza a escribir
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleChange = (e) => setCampo(e.target.name, e.target.value);

  const validar = () => {
    const nuevosErrores = validarIncidencia(formData, { modoCompletar, resumenTrabajo });
    setErrors(nuevosErrores);
    return esFormularioValido(nuevosErrores);
  };

  const cerrar = () => {
    setFotosAntes([]);
    setFotosDespues([]);
    setMateriales([]);
    setResumenTrabajo('');
    setErrors({});
    onCerrar?.();
  };

  const guardar = async () => {
    if (!validar()) return;

    try {
      if (modoCompletar && incidencia) {
        const resultado = await completarIncidencia(incidencia.id, { resumenTrabajo, materiales });

        if (fotosDespues.length > 0) {
          await subirFotosIncidencia(incidencia.id, fotosDespues, 'despues');
        }

        if (resultado.success) {
          onCompletada?.(incidencia.id);
        }
      } else if (incidencia) {
        await actualizarIncidencia(incidencia.id, {
          titulo: formData.titulo,
          descripcion: formData.descripcion,
          plantId: formData.plantId,
          estado: formData.estado
        });
      } else {
        const resultado = await crearIncidencia(formData);

        if (fotosAntes.length > 0 && resultado?.incidencia?.id) {
          await subirFotosIncidencia(resultado.incidencia.id, fotosAntes, 'antes');
        }
      }

      onGuardada?.();
      cerrar();
    } catch (error) {
      console.error('❌ Error al guardar incidencia:', error);
      setErrors({ submit: error.response?.data?.message || error.message });
    }
  };

  return {
    formData,
    setCampo,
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
