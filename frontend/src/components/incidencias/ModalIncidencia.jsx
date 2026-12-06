import { useState, useEffect, useRef } from 'react';
import { useIncidenciasStore } from '../../stores/incidenciasStore';
import { usePlantasStore } from '../../stores/plantasStore';
import { useAuthStore } from '../../stores/authStore';
import { clsx } from 'clsx';


// 🎨 Componente de Subida de Fotos
const SubidaFotos = ({ tipo, onFotosChange, fotosExistentes = [] }) => {
  const [fotos, setFotos] = useState(fotosExistentes);
  const fileInputRef = useRef();

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const nuevasFotos = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      nombre: file.name,
      tamaño: (file.size / 1024 / 1024).toFixed(2) + ' MB'
    }));
    
    const todasFotos = [...fotos, ...nuevasFotos];
    setFotos(todasFotos);
    onFotosChange(todasFotos.map(f => f.file));
  };

  const eliminarFoto = (index) => {
    const nuevasFotos = fotos.filter((_, i) => i !== index);
    setFotos(nuevasFotos);
    onFotosChange(nuevasFotos.map(f => f.file));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-medium text-secondary-700">
          Fotos {tipo === 'antes' ? 'antes' : 'después'} del trabajo
        </label>
        <span className="text-xs text-secondary-500">
          {fotos.length} / 10 fotos
        </span>
      </div>

      {/* Área de subida */}
      <div
        className={clsx(
          "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200",
          "hover:border-primary-400 hover:bg-primary-50",
          "border-secondary-300 bg-secondary-50"
        )}
        onClick={() => fileInputRef.current?.click()}
      >
        <svg className="mx-auto h-12 w-12 text-secondary-500" stroke="currentColor" fill="none" viewBox="0 0 48 48">
          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="mt-2">
          <p className="text-sm font-medium text-secondary-900">
            Haz clic para subir fotos
          </p>
          <p className="text-xs text-secondary-500">
            PNG, JPG, WEBP hasta 10MB cada una
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Vista previa de fotos */}
      {fotos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {fotos.map((foto, index) => (
            <div key={index} className="relative group">
              <img
                src={foto.preview}
                alt={`Preview ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg border border-secondary-200"
              />
              <button
                type="button"
                onClick={() => eliminarFoto(index)}
                className="absolute -top-2 -right-2 bg-error-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                ×
              </button>
              <div className="text-xs text-secondary-500 truncate mt-1">
                {foto.nombre}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 🎨 Componente de Formulario de Materiales
const FormularioMateriales = ({ onMaterialesChange, materialesIniciales = [] }) => {
  const [materiales, setMateriales] = useState(materialesIniciales);

  const agregarMaterial = () => {
    const nuevoMaterial = { nombre: '', cantidad: 1, unidad: 'unidad', costo: 0 };
    const nuevosMateriales = [...materiales, nuevoMaterial];
    setMateriales(nuevosMateriales);
    onMaterialesChange(nuevosMateriales);
  };

  const actualizarMaterial = (index, campo, valor) => {
    const nuevosMateriales = materiales.map((material, i) => 
      i === index ? { ...material, [campo]: valor } : material
    );
    setMateriales(nuevosMateriales);
    onMaterialesChange(nuevosMateriales);
  };

  const eliminarMaterial = (index) => {
    const nuevosMateriales = materiales.filter((_, i) => i !== index);
    setMateriales(nuevosMateriales);
    onMaterialesChange(nuevosMateriales);
  };

  const calcularTotal = () => {
    return materiales.reduce((total, material) => {
      return total + (material.cantidad * material.costo);
    }, 0);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-medium text-secondary-700">
          Materiales utilizados
        </label>
        <button
          type="button"
          onClick={agregarMaterial}
          className="px-3 py-1 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors"
        >
          + Agregar
        </button>
      </div>

      {materiales.length === 0 ? (
        <div className="text-center py-6 bg-secondary-50 rounded-lg border border-dashed border-secondary-300">
          <svg className="mx-auto h-8 w-8 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="mt-2 text-sm text-secondary-500">No hay materiales agregados</p>
        </div>
      ) : (
        <div className="space-y-3">
          {materiales.map((material, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-white border border-secondary-200 rounded-lg">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Nombre del material"
                  value={material.nombre}
                  onChange={(e) => actualizarMaterial(index, 'nombre', e.target.value)}
                  className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Cantidad"
                    value={material.cantidad}
                    onChange={(e) => actualizarMaterial(index, 'cantidad', parseFloat(e.target.value) || 0)}
                    className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-20"
                  />
                  <select
                    value={material.unidad}
                    onChange={(e) => actualizarMaterial(index, 'unidad', e.target.value)}
                    className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="unidad">Unidad</option>
                    <option value="metro">Metro</option>
                    <option value="litro">Litro</option>
                    <option value="kg">Kilogramo</option>
                    <option value="caja">Caja</option>
                  </select>
                </div>
                <input
                  type="number"
                  placeholder="Costo unitario"
                  value={material.costo}
                  onChange={(e) => actualizarMaterial(index, 'costo', parseFloat(e.target.value) || 0)}
                  className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    ${(material.cantidad * material.costo).toLocaleString('es-CL')}
                  </span>
                  <button
                    type="button"
                    onClick={() => eliminarMaterial(index)}
                    className="text-error-600 hover:text-error-800 p-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {/* Total */}
          {materiales.length > 0 && (
            <div className="flex justify-between items-center pt-3 border-t border-secondary-200">
              <span className="text-sm font-medium text-secondary-700">Total materiales:</span>
              <span className="text-lg font-bold text-primary-600">
                ${calcularTotal().toLocaleString('es-CL')}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const estados = {
  pendiente: { label: 'Pendiente', color: 'text-warning-700 bg-warning-50 border-warning-200' },
  en_progreso: { label: 'En Progreso', color: 'text-primary-600 bg-primary-50 border-primary-200' },
  resuelto: { label: 'Resuelto', color: 'text-success-600 bg-success-50 border-success-200' }
};

// 🎯 MODAL PRINCIPAL CORREGIDO
export default function ModalIncidencia({ isOpen, onClose, incidencia, plantaPreSeleccionada, modoCompletar = false, onIncidenciaGuardada }) {
  const { 
    crearIncidencia, 
    actualizarIncidencia,
    completarIncidencia,
    subirFotosIncidencia,
    generarReportePDF,
    loading 
  } = useIncidenciasStore();
  
  const { plantas, obtenerPlantas, obtenerPlantasPorCliente } = usePlantasStore();
  const { user } = useAuthStore();
  
  const [plantasPermitidas, setPlantasPermitidas] = useState([]);
  const [cargandoPlantas, setCargandoPlantas] = useState(false);
  
  // ✅ NUEVOS ESTADOS PARA FOTOS Y MATERIALES
  const [fotosAntes, setFotosAntes] = useState([]);
  const [fotosDespues, setFotosDespues] = useState([]);
  const [materiales, setMateriales] = useState([]);
  const [resumenTrabajo, setResumenTrabajo] = useState('');
  
  const [formData, setFormData] = useState({
    plantId: plantaPreSeleccionada || '',
    titulo: '',
    descripcion: '',
    estado: 'pendiente'
  });
  const [errors, setErrors] = useState({});
  // Confirmación visible tras guardar: { titulo, detalle, aviso, resuelta, incidenciaId }
  const [exito, setExito] = useState(null);
  const [descargandoPDF, setDescargandoPDF] = useState(false);
  const temporizadorCierre = useRef(null);

  // Si el modal se desmonta, no dejar el cierre automático pendiente
  useEffect(() => () => clearTimeout(temporizadorCierre.current), []);

  // ✅ Cargar plantas según el rol del usuario - CORREGIDO
useEffect(() => {
  const cargarPlantasPermitidas = async () => {
    if (!isOpen || !user) return;
    
    setCargandoPlantas(true);
    try {
      if (user.rol === 'cliente') {
        console.log('🔍 Cargando plantas para cliente:', user.id);
        const plantasCliente = await obtenerPlantasPorCliente(user.id);
        console.log('📊 Plantas del cliente cargadas:', plantasCliente);
        setPlantasPermitidas(plantasCliente || []);
        
        if (plantasCliente && plantasCliente.length === 1 && !plantaPreSeleccionada && !incidencia) {
          setFormData(prev => ({ ...prev, plantId: plantasCliente[0].id }));
        }
      } else {
        // ✅ PARA SUPERADMIN/ADMIN/TECNICO - SOLUCIÓN CORREGIDA
        console.log('🔍 Cargando todas las plantas para:', user.rol);
        
        // Esperar a que las plantas se carguen completamente
        const resultado = await obtenerPlantas(100);
        console.log('📊 Resultado de obtenerPlantas:', resultado);
        
        // Usar las plantas directamente del resultado o del store
        if (resultado && resultado.plantas) {
          setPlantasPermitidas(resultado.plantas);
          console.log('✅ Plantas cargadas desde resultado:', resultado.plantas.length);
        } else {
          // Fallback: usar el store después de un pequeño delay
          setTimeout(() => {
            console.log('🔄 Plantas desde store (fallback):', plantas);
            setPlantasPermitidas(plantas);
          }, 100);
        }
      }
    } catch (error) {
      console.error('❌ Error cargando plantas:', error);
      setPlantasPermitidas([]);
    } finally {
      setCargandoPlantas(false);
    }
  };

  cargarPlantasPermitidas();
}, [isOpen, user, obtenerPlantas, obtenerPlantasPorCliente]);

// ✅ EFECTO ADICIONAL para sincronizar plantas cuando el store se actualice
useEffect(() => {
  if (user?.rol !== 'cliente' && plantas.length > 0 && isOpen) {
    console.log('🔄 Sincronizando plantas desde store:', plantas.length);
    setPlantasPermitidas(plantas);
  }
}, [plantas, user, isOpen]);

  // ✅ Cargar datos de la incidencia existente
  useEffect(() => {
    if (incidencia) {
      console.log('📝 Cargando datos de incidencia existente:', incidencia);
      setFormData({
        plantId: incidencia.plantId || '',
        titulo: incidencia.titulo || '',
        descripcion: incidencia.descripcion || '',
        estado: incidencia.estado || 'pendiente'
      });

      // Cargar datos adicionales si estamos en modo completar
      if (modoCompletar) {
        setResumenTrabajo(incidencia.resumenTrabajo || '');
        setMateriales(incidencia.materiales || []);
      }
    } else {
      // Nueva incidencia
      setFormData({
        plantId: plantaPreSeleccionada || '',
        titulo: '',
        descripcion: '',
        estado: 'pendiente'
      });
    }
    setErrors({});
  }, [incidencia, plantaPreSeleccionada, modoCompletar]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.plantId) {
      newErrors.plantId = 'Selecciona una planta';
    }
    
    if (!formData.titulo.trim()) {
      newErrors.titulo = 'El título es requerido';
    } else if (formData.titulo.trim().length < 5) {
      newErrors.titulo = 'El título debe tener al menos 5 caracteres';
    }
    
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    } else if (formData.descripcion.trim().length < 10) {
      newErrors.descripcion = 'La descripción debe tener al menos 10 caracteres';
    }

    // ✅ VALIDACIONES PARA MODO COMPLETAR
    if (modoCompletar) {
      if (!resumenTrabajo.trim()) {
        newErrors.resumenTrabajo = 'El resumen del trabajo es requerido';
      } else if (resumenTrabajo.trim().length < 20) {
        newErrors.resumenTrabajo = 'El resumen debe tener al menos 20 caracteres';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // ✅ MANEJADORES PARA FOTOS Y MATERIALES
  const handleFotosAntesChange = (nuevasFotos) => {
    setFotosAntes(nuevasFotos);
  };

  const handleFotosDespuesChange = (nuevasFotos) => {
    setFotosDespues(nuevasFotos);
  };

  const handleMaterialesChange = (nuevosMateriales) => {
    setMateriales(nuevosMateriales);
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }

    // Subir fotos después de guardar: si fallan, la incidencia ya quedó guardada,
    // así que se avisa sin impedir que el modal confirme y se cierre.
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

    try {
        let confirmacion;

        if (modoCompletar && incidencia) {
            await completarIncidencia(incidencia.id, {
                resumenTrabajo,
                materiales
            });
            const aviso = await subirFotosSinBloquear(incidencia.id, fotosDespues, 'despues');
            confirmacion = {
                titulo: 'Incidencia resuelta',
                detalle: `"${incidencia.titulo}" quedó marcada como resuelta.`,
                aviso,
                resuelta: true,
                incidenciaId: incidencia.id
            };

        } else if (incidencia) {
            await actualizarIncidencia(incidencia.id, {
                titulo: formData.titulo,
                descripcion: formData.descripcion,
                plantId: formData.plantId,
                estado: formData.estado
            });
            const resuelta = formData.estado === 'resuelto' && incidencia.estado !== 'resuelto';
            const etiqueta = estados[formData.estado]?.label || formData.estado;
            confirmacion = {
                titulo: resuelta ? 'Incidencia resuelta' : 'Incidencia actualizada',
                detalle: formData.estado !== incidencia.estado
                    ? `"${formData.titulo}" ahora está en estado ${etiqueta}.`
                    : `Los cambios de "${formData.titulo}" se guardaron.`,
                resuelta,
                incidenciaId: incidencia.id
            };

        } else {
            const resultado = await crearIncidencia(formData);
            const aviso = await subirFotosSinBloquear(resultado?.incidencia?.id, fotosAntes, 'antes');
            confirmacion = {
                titulo: 'Incidencia reportada',
                detalle: `"${formData.titulo}" se registró correctamente.`,
                aviso,
                resuelta: false,
                incidenciaId: resultado?.incidencia?.id
            };
        }

        setExito(confirmacion);
        // La página recarga la lista y muestra su aviso; el modal se cierra solo
        if (onIncidenciaGuardada) {
            onIncidenciaGuardada(confirmacion.titulo);
        }
        clearTimeout(temporizadorCierre.current);
        temporizadorCierre.current = setTimeout(handleClose, confirmacion.aviso ? 5000 : 2500);

    } catch (error) {
        console.error('❌ Error al guardar incidencia:', error);
        setErrors({ submit: error.response?.data?.message || error.message });
    }
};

  const handleDescargarPDF = async () => {
    if (!exito?.incidenciaId) return;
    clearTimeout(temporizadorCierre.current); // no cerrar mientras descarga
    setDescargandoPDF(true);
    try {
      await generarReportePDF(exito.incidenciaId);
    } catch (error) {
      console.error('❌ Error al descargar PDF:', error);
    } finally {
      setDescargandoPDF(false);
      handleClose();
    }
  };

  const handleClose = () => {
    // Limpiar estados al cerrar
    clearTimeout(temporizadorCierre.current);
    setExito(null);
    setFotosAntes([]);
    setFotosDespues([]);
    setMateriales([]);
    setResumenTrabajo('');
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  const puedeGestionarEstado = user?.rol === 'superadmin' || user?.rol === 'admin' || user?.rol === 'tecnico';
  const esEdicion = !!incidencia;


  // Obtener nombre de la planta seleccionada para mostrar
  const plantaSeleccionada = plantasPermitidas.find(p => p.id === formData.plantId);

  return (
    <div className="modal-backdrop">
      <div 
        className="modal-panel max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start sm:items-center p-4 sm:p-6 border-b border-secondary-100 sticky top-0 bg-white">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 ${
              modoCompletar ? 'bg-success-100' : 'bg-error-100'
            }`}>
              <svg className={`w-4 h-4 sm:w-5 sm:h-5 ${
                modoCompletar ? 'text-success-600' : 'text-error-600'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {modoCompletar ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                )}
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-secondary-900 truncate">
                {modoCompletar ? 'Completar Incidencia' : esEdicion ? 'Editar Incidencia' : 'Reportar Nueva Incidencia'}
              </h2>
              <p className="text-xs sm:text-sm text-secondary-500 hidden xs:block">
                {modoCompletar ? 'Documenta el trabajo realizado y materiales usados' : 
                 esEdicion ? 'Actualiza la información de la incidencia' : 'Completa los detalles del problema'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-secondary-500 hover:text-secondary-600 hover:bg-secondary-100 rounded-lg transition-all duration-200 flex-shrink-0 ml-2"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Confirmación tras guardar: reemplaza el formulario hasta que el modal se cierra */}
        {exito ? (
          <div className="p-6 sm:p-10 flex flex-col items-center text-center gap-4" role="status" aria-live="polite">
            <div className="w-16 h-16 rounded-full bg-success-100 flex items-center justify-center">
              <svg className="w-9 h-9 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-secondary-900">{exito.titulo}</h3>
              <p className="mt-1 text-sm text-secondary-600">{exito.detalle}</p>
              {exito.aviso && (
                <p className="mt-3 text-sm text-warning-800 bg-warning-50 border border-warning-200 rounded-lg px-3 py-2">{exito.aviso}</p>
              )}
            </div>
            <div className="flex flex-col xs:flex-row gap-2 w-full xs:w-auto">
              {exito.resuelta && (
                <button
                  type="button"
                  onClick={handleDescargarPDF}
                  disabled={descargandoPDF}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-success-600 hover:bg-success-700 rounded-lg disabled:opacity-50"
                >
                  {descargandoPDF ? 'Descargando...' : 'Descargar reporte PDF'}
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-sm font-medium text-secondary-700 bg-white hover:bg-secondary-50 border border-secondary-300 rounded-lg"
              >
                Cerrar
              </button>
            </div>
            <p className="text-xs text-secondary-500">Esta ventana se cerrará automáticamente.</p>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* ✅ SECCIÓN FOTOS ANTES (solo para nueva incidencia) */}
          {!modoCompletar && !esEdicion && (
            <div className="border border-secondary-200 rounded-xl p-4 bg-secondary-50">
              <SubidaFotos
                tipo="antes"
                onFotosChange={handleFotosAntesChange}
                fotosExistentes={[]}
              />
            </div>
          )}

          {/* Campo Planta - MEJORADO */}
          <div className="space-y-2">
            <label htmlFor="plantId" className="block text-sm font-medium text-secondary-700">
              infraestructura *
            </label>
            
            {cargandoPlantas ? (
              <div className="px-3 sm:px-4 py-2 sm:py-3 bg-secondary-100 rounded-lg sm:rounded-xl text-secondary-500 text-sm sm:text-base text-center">
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Cargando infraestructuras...
                </div>
              </div>
            ) : user?.rol === 'cliente' && plantasPermitidas.length === 0 ? (
              <div className="px-3 sm:px-4 py-2 sm:py-3 bg-warning-50 border border-warning-200 rounded-lg sm:rounded-xl text-warning-700 text-sm sm:text-base">
                No tienes infraestructuras asignadas. Contacta al administrador.
              </div>
            ) : user?.rol === 'cliente' && plantasPermitidas.length === 1 ? (
              <div>
                <div className="px-3 sm:px-4 py-2 sm:py-3 bg-primary-50 border border-primary-200 rounded-lg sm:rounded-xl text-primary-700 text-sm sm:text-base">
                  <div className="font-medium">{plantasPermitidas[0]?.nombre}</div>
                  <div className="text-xs text-primary-600">{plantasPermitidas[0]?.ubicacion}</div>
                </div>
                <input 
                  type="hidden" 
                  name="plantId" 
                  value={plantasPermitidas[0]?.id} 
                  onChange={handleChange}
                />
                <p className="text-xs text-primary-600 mt-1">
                  Esta es tu única infraestructura asignada
                </p>
              </div>
            ) : (
              <select
                id="plantId"
                name="plantId"
                required
                value={formData.plantId}
                onChange={handleChange}
                disabled={cargandoPlantas}
                className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                  errors.plantId 
                    ? 'border-error-300 bg-error-50' 
                    : cargandoPlantas
                    ? 'border-secondary-300 bg-secondary-100 text-secondary-500'
                    : 'border-secondary-300 hover:border-secondary-400'
                }`}
              >
                <option value="">{cargandoPlantas ? 'Cargando...' : 'Seleccionar planta...'}</option>
                {plantasPermitidas.map((planta) => (
                  <option key={planta.id} value={planta.id}>
                    {planta.nombre} - {planta.ubicacion}
                  </option>
                ))}
              </select>
            )}
            
            {errors.plantId && (
              <p className="text-sm text-error-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.plantId}
              </p>
            )}

            {/* Mostrar información de la planta seleccionada */}
            {plantaSeleccionada && (
              <div className="bg-success-50 border border-success-200 rounded-lg p-3 mt-2">
                <div className="flex items-center gap-2 text-sm text-success-700">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>
                    <strong>{plantaSeleccionada.nombre}</strong> - {plantaSeleccionada.ubicacion}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Resto del formulario (mantener igual) */}
          {/* Campo Título */}
          <div className="space-y-2">
            <label htmlFor="titulo" className="block text-sm font-medium text-secondary-700">
              Título del Problema *
            </label>
            <input
              type="text"
              id="titulo"
              name="titulo"
              required
              value={formData.titulo}
              onChange={handleChange}
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                errors.titulo 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              placeholder="Ej: Bomba principal presentando fallos intermitentes"
            />
            {errors.titulo && (
              <p className="text-sm text-error-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.titulo}
              </p>
            )}
          </div>

          {/* Campo Descripción */}
          <div className="space-y-2">
            <label htmlFor="descripcion" className="block text-sm font-medium text-secondary-700">
              Descripción Detallada *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              required
              rows={3}
              value={formData.descripcion}
              onChange={handleChange}
              className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none text-sm sm:text-base ${
                errors.descripcion 
                  ? 'border-error-300 bg-error-50' 
                  : 'border-secondary-300 hover:border-secondary-400'
              }`}
              placeholder="Describe el problema en detalle..."
            />
            {errors.descripcion && (
              <p className="text-sm text-error-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errors.descripcion}
              </p>
            )}
            <p className="text-xs text-secondary-500">
              Mínimo 10 caracteres. Incluye todos los detalles relevantes para una atención eficiente.
            </p>
          </div>

          {/* ✅ SECCIÓN COMPLETAR TRABAJO */}
          {modoCompletar && (
            <>
              {/* Resumen del Trabajo */}
              <div className="space-y-2">
                <label htmlFor="resumenTrabajo" className="block text-sm font-medium text-secondary-700">
                  Resumen del Trabajo Realizado *
                </label>
                <textarea
                  id="resumenTrabajo"
                  name="resumenTrabajo"
                  required
                  rows={4}
                  value={resumenTrabajo}
                  onChange={(e) => setResumenTrabajo(e.target.value)}
                  className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none text-sm sm:text-base ${
                    errors.resumenTrabajo 
                      ? 'border-error-300 bg-error-50' 
                      : 'border-secondary-300 hover:border-secondary-400'
                  }`}
                  placeholder="Describe detalladamente el trabajo realizado, pasos seguidos, soluciones implementadas..."
                />
                {errors.resumenTrabajo && (
                  <p className="text-sm text-error-600 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors.resumenTrabajo}
                  </p>
                )}
              </div>

              {/* Fotos Después */}
              <div className="border border-secondary-200 rounded-xl p-4 bg-success-50">
                <SubidaFotos
                  tipo="despues"
                  onFotosChange={handleFotosDespuesChange}
                  fotosExistentes={[]}
                />
              </div>

              {/* Materiales Utilizados */}
              <div className="border border-secondary-200 rounded-xl p-4 bg-primary-50">
                <FormularioMateriales
                  onMaterialesChange={handleMaterialesChange}
                  materialesIniciales={materiales}
                />
              </div>
            </>
          )}

          {/* Campo Estado (solo para admin/tecnico) */}
          {puedeGestionarEstado && (
            <div className="space-y-2">
              <label htmlFor="estado" className="block text-sm font-medium text-secondary-700">
                Estado de la Incidencia
              </label>
              <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-3">
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-secondary-400 text-sm sm:text-base"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_progreso">En Progreso</option>
                  <option value="resuelto">Resuelto</option>
                </select>
                <span className={`px-3 py-2 rounded-lg text-sm font-medium border text-center xs:text-left ${estados[formData.estado]?.color || estados.pendiente.color}`}>
                  {estados[formData.estado]?.label || 'Pendiente'}
                </span>
              </div>
              <p className="text-xs text-secondary-500">
                Solo administradores y técnicos pueden modificar el estado.
              </p>
            </div>
          )}

          {/* Información del usuario */}
          <div className="bg-secondary-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-secondary-200">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-semibold">
                  {user?.nombre?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="text-xs sm:text-sm min-w-0">
                <p className="text-secondary-900 font-medium truncate">{user?.nombre || 'Usuario'}</p>
                <p className="text-secondary-500 capitalize">{user?.rol || 'sin rol'}</p>
              </div>
            </div>
          </div>

          {/* Error al guardar (respuesta del backend o de red) */}
          {errors.submit && (
            <div role="alert" className="bg-error-50 border border-error-200 text-error-700 text-sm rounded-lg p-3">
              No se pudo guardar la incidencia: {errors.submit}
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex flex-col-reverse xs:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-secondary-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium text-secondary-700 hover:text-secondary-900 bg-white hover:bg-secondary-50 border border-secondary-300 rounded-lg sm:rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-1 xs:flex-none"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || cargandoPlantas}
              className={`px-4 sm:px-6 py-2 sm:py-3 text-sm font-medium text-white rounded-lg sm:rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center flex-1 xs:flex-none ${
                modoCompletar 
                  ? 'bg-gradient-to-r from-success-600 to-success-700 hover:from-success-700 hover:to-success-800'
                  : 'bg-gradient-to-r from-error-600 to-error-700 hover:from-error-700 hover:to-error-800'
              }`}
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>
                    {modoCompletar ? 'Completar Incidencia' : 
                     esEdicion ? 'Actualizar Incidencia' : 'Reportar Incidencia'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}