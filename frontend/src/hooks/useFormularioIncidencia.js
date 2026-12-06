import { useState, useEffect, useRef } from 'react';
import { useIncidenciasStore } from '../stores/incidenciasStore';
import { crearFormularioIncidencia, validarIncidencia, confirmacionIncidencia } from '../domain/incidencias';
import { esFormularioValido } from '../domain/trabajos';

/**
 * Estado y acciones del formulario de incidencias (crear, editar y completar).
 * No depende del DOM: la vista decide cómo mostrar campos y confirmaciones.
 *
 * Tras guardar, `exito` contiene la confirmación ({ titulo, detalle, aviso, resuelta, incidenciaId })
 * y el formulario se cierra solo a los 2,5 s (5 s si hay un aviso).
 * - `onGuardada(titulo)`: después de guardar con éxito, para que la página recargue la lista.
 * - `onCerrar()`: al cerrar el formulario.
 */
export function useFormularioIncidencia({ incidencia, plantaPreSeleccionada, modoCompletar, onGuardada, onCerrar }) {
  const {
    crearIncidencia,
    actualizarIncidencia,
    completarIncidencia,
    subirFotosIncidencia,
    generarReportePDF,
    loading
  } = useIncidenciasStore();

  const [formData, setFormData] = useState(() => crearFormularioIncidencia(null, plantaPreSeleccionada));
  const [errors, setErrors] = useState({});
  const [fotosAntes, setFotosAntes] = useState([]);
  const [fotosDespues, setFotosDespues] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [resumenTrabajo, setResumenTrabajo] = useState('');
  const [exito, setExito] = useState(null);
  const [descargandoPDF, setDescargandoPDF] = useState(false);
  const temporizadorCierre = useRef(null);

  // Si el formulario se desmonta, no dejar el cierre automático pendiente
  useEffect(() => () => clearTimeout(temporizadorCierre.current), []);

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
    clearTimeout(temporizadorCierre.current);
    setExito(null);
    setFotosAntes([]);
    setFotosDespues([]);
    setMateriales([]);
    setResumenTrabajo('');
    setErrors({});
    onCerrar?.();
  };

  // Las fotos se suben después de guardar: si fallan, la incidencia ya quedó guardada,
  // así que se avisa sin impedir la confirmación.
  const subirFotosSinBloquear = async (id, fotos, tipo) => {
    if (fotos.length === 0 || !id) return null;
    try {
      await subirFotosIncidencia(id, fotos, tipo);
      return null;
    } catch (error) {
      console.error('❌ Error al subir fotos:', error);
      return 'No se pudieron subir las fotos. Puedes intentarlo de nuevo más tarde.';
    }
  };

  const guardar = async () => {
    if (!validar()) return;

    try {
      let confirmacion;

      if (modoCompletar && incidencia) {
        await completarIncidencia(incidencia.id, { resumenTrabajo, materiales });
        const aviso = await subirFotosSinBloquear(incidencia.id, fotosDespues, 'despues');
        confirmacion = confirmacionIncidencia({ accion: 'completar', incidencia, aviso });
      } else if (incidencia) {
        await actualizarIncidencia(incidencia.id, {
          titulo: formData.titulo,
          descripcion: formData.descripcion,
          plantId: formData.plantId,
          estado: formData.estado
        });
        confirmacion = confirmacionIncidencia({ accion: 'editar', incidencia, formData });
      } else {
        const resultado = await crearIncidencia(formData);
        const id = resultado?.incidencia?.id;
        const aviso = await subirFotosSinBloquear(id, fotosAntes, 'antes');
        confirmacion = confirmacionIncidencia({ accion: 'crear', formData, aviso, incidenciaId: id });
      }

      setExito(confirmacion);
      onGuardada?.(confirmacion.titulo);
      clearTimeout(temporizadorCierre.current);
      temporizadorCierre.current = setTimeout(cerrar, confirmacion.aviso ? 5000 : 2500);
    } catch (error) {
      console.error('❌ Error al guardar incidencia:', error);
      setErrors({ submit: error.response?.data?.message || error.message });
    }
  };

  const descargarPDF = async () => {
    if (!exito?.incidenciaId) return;
    clearTimeout(temporizadorCierre.current); // no cerrar mientras descarga
    setDescargandoPDF(true);
    try {
      await generarReportePDF(exito.incidenciaId);
    } catch (error) {
      console.error('❌ Error al descargar PDF:', error);
    } finally {
      setDescargandoPDF(false);
      cerrar();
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
    cerrar,
    exito,
    descargandoPDF,
    descargarPDF
  };
}
