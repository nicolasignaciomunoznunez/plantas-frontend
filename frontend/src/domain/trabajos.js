// Reglas compartidas por incidencias y mantenimientos al documentar un trabajo:
// resumen, materiales usados y mensajes de error. Sin React ni APIs del navegador.

export const UNIDADES_MATERIAL = [
  { value: 'unidad', label: 'Unidad' },
  { value: 'metro', label: 'Metro' },
  { value: 'litro', label: 'Litro' },
  { value: 'kg', label: 'Kilogramo' },
  { value: 'caja', label: 'Caja' }
];

export const ROLES_GESTION_ESTADO = ['superadmin', 'admin', 'tecnico'];

export const puedeGestionarEstado = (user) => ROLES_GESTION_ESTADO.includes(user?.rol);

/** Crea un material vacío. `campoNombre` es 'nombre' en incidencias y 'material_nombre' en mantenimientos. */
export const crearMaterialVacio = (campoNombre = 'nombre') => ({ [campoNombre]: '', cantidad: 1, unidad: 'unidad', costo: 0 });

export const subtotalMaterial = (material) => material.cantidad * material.costo;

export const totalMateriales = (materiales) =>
  materiales.reduce((total, material) => total + subtotalMaterial(material), 0);

/** Devuelve el mensaje de error del resumen de trabajo, o null si es válido. */
export function validarResumenTrabajo(resumenTrabajo = '') {
  if (!resumenTrabajo.trim()) return 'El resumen del trabajo es requerido';
  if (resumenTrabajo.trim().length < 20) return 'El resumen debe tener al menos 20 caracteres';
  return null;
}

/** Devuelve el mensaje de error de la descripción, o null si es válida. */
export function validarDescripcion(descripcion = '') {
  if (!descripcion.trim()) return 'La descripción es requerida';
  if (descripcion.trim().length < 10) return 'La descripción debe tener al menos 10 caracteres';
  return null;
}

export const esFormularioValido = (errores) => Object.keys(errores).length === 0;
