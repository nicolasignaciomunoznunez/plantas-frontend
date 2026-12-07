// Reglas y formatos del perfil de usuario, sin React ni APIs del navegador.

export const CONTRASEÑA_VACIA = {
  contraseñaActual: '',
  nuevaContraseña: '',
  confirmarContraseña: ''
};

export const LARGO_MINIMO_CONTRASEÑA = 6;

/** Datos editables del perfil a partir del usuario. */
export const datosPerfilDesdeUsuario = (user) => ({
  nombre: user?.nombre || '',
  email: user?.email || ''
});

/** Devuelve el mensaje de error del cambio de contraseña, o null si es válido. */
export function validarCambioContraseña({ nuevaContraseña, confirmarContraseña }) {
  if (nuevaContraseña !== confirmarContraseña) return 'Las contraseñas no coinciden';
  if (nuevaContraseña.length < LARGO_MINIMO_CONTRASEÑA) {
    return `La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASEÑA} caracteres`;
  }
  return null;
}

/** Fecha legible en español ("2 de enero de 2024, 07:00"). */
export function formatearFechaPerfil(fecha) {
  if (!fecha) return 'Nunca';

  try {
    const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
    if (isNaN(fechaObj.getTime())) return 'Fecha inválida';

    return fechaObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Fecha inválida';
  }
}

const ICONOS_ROL = { admin: '👑', tecnico: '🔧', cliente: '👤' };

export const obtenerIconoRol = (rol) => ICONOS_ROL[rol] || '👤';
