// Reglas del registro de cuentas, sin React ni APIs del navegador.

export const REGISTRO_VACIO = {
  nombre: '',
  email: '',
  password: '',
  confirmPassword: '',
  rol: 'cliente'
};

export const LARGO_MINIMO_CONTRASEÑA_REGISTRO = 8;
export const SEGUNDOS_ENTRE_REENVIOS = 60;

/** Devuelve el mensaje de error del formulario de registro, o null si es válido. */
export function validarRegistro({ password, confirmPassword }) {
  if (password !== confirmPassword) return 'Las contraseñas no coinciden';
  if (password.length < LARGO_MINIMO_CONTRASEÑA_REGISTRO) {
    return `La contraseña debe tener al menos ${LARGO_MINIMO_CONTRASEÑA_REGISTRO} caracteres`;
  }
  return null;
}

/** Datos que se envían al backend (sin la confirmación de contraseña). */
export const datosRegistroParaEnviar = ({ nombre, email, password, rol }) => ({ nombre, email, password, rol });
