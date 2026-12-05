// Reglas del registro de cuentas, sin React ni APIs del navegador.
import { validarCambioContraseña } from './perfil';

export const REGISTRO_VACIO = {
  nombre: '',
  email: '',
  password: '',
  confirmPassword: '',
  rol: 'cliente'
};

/** Devuelve el mensaje de error del formulario de registro, o null si es válido. */
export const validarRegistro = ({ password, confirmPassword }) =>
  validarCambioContraseña({ nuevaContraseña: password, confirmarContraseña: confirmPassword });

/** Datos que se envían al backend (sin la confirmación de contraseña). */
export const datosRegistroParaEnviar = ({ nombre, email, password, rol }) => ({ nombre, email, password, rol });
