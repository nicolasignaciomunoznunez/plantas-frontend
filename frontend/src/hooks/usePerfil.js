import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { CONTRASEÑA_VACIA, datosPerfilDesdeUsuario, validarCambioContraseña } from '../domain/perfil';

const SIN_MENSAJE = { tipo: '', texto: '' };

/**
 * Estado y acciones de la pantalla de perfil: ver, editar datos y cambiar contraseña.
 * No depende del DOM, así que la app móvil puede usarlo con otra vista.
 */
export function usePerfil() {
  const { user, actualizarPerfil, cambiarContraseña, obtenerPerfilActualizado } = useAuthStore();

  const [modoEdicion, setModoEdicion] = useState(false);
  const [modoCambioContraseña, setModoCambioContraseña] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState(SIN_MENSAJE);
  const [formData, setFormData] = useState(datosPerfilDesdeUsuario(null));
  const [passwordData, setPasswordData] = useState(CONTRASEÑA_VACIA);

  // Completar datos que el login no trae (verificación, fecha de creación)
  useEffect(() => {
    if (user && (!user.estaVerificado || !user.creadoEn)) {
      obtenerPerfilActualizado().catch((error) => {
        console.error('❌ [PROFILE] Error actualizando perfil:', error);
      });
    }
  }, [user, obtenerPerfilActualizado]);

  useEffect(() => {
    if (user) setFormData(datosPerfilDesdeUsuario(user));
  }, [user]);

  // Los mensajes desaparecen a los 5 segundos
  useEffect(() => {
    if (!mensaje.texto) return undefined;
    const timer = setTimeout(() => setMensaje(SIN_MENSAJE), 5000);
    return () => clearTimeout(timer);
  }, [mensaje]);

  const mostrarMensaje = (tipo, texto) => setMensaje({ tipo, texto });

  const guardarPerfil = async () => {
    setLoading(true);
    try {
      const resultado = await actualizarPerfil(formData);
      if (resultado.success) {
        mostrarMensaje('success', 'Perfil actualizado correctamente');
        setModoEdicion(false);
      } else {
        mostrarMensaje('error', resultado.message || 'Error al actualizar perfil');
      }
    } catch {
      mostrarMensaje('error', 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const guardarContraseña = async () => {
    const error = validarCambioContraseña(passwordData);
    if (error) {
      mostrarMensaje('error', error);
      return;
    }

    setLoading(true);
    try {
      const resultado = await cambiarContraseña({
        contraseñaActual: passwordData.contraseñaActual,
        nuevaContraseña: passwordData.nuevaContraseña
      });

      if (resultado.success) {
        mostrarMensaje('success', 'Contraseña cambiada correctamente');
        setModoCambioContraseña(false);
        setPasswordData(CONTRASEÑA_VACIA);
      } else {
        mostrarMensaje('error', resultado.message || 'Error al cambiar contraseña');
      }
    } catch {
      mostrarMensaje('error', 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const cambiarCampoPerfil = (name, value) => setFormData(prev => ({ ...prev, [name]: value }));
  const cambiarCampoContraseña = (name, value) => setPasswordData(prev => ({ ...prev, [name]: value }));

  const cancelarEdicion = () => {
    setFormData(datosPerfilDesdeUsuario(user));
    setModoEdicion(false);
  };

  const cancelarCambioContraseña = () => {
    setPasswordData(CONTRASEÑA_VACIA);
    setModoCambioContraseña(false);
  };

  return {
    user,
    loading,
    mensaje,
    modoEdicion,
    modoCambioContraseña,
    iniciarEdicion: () => setModoEdicion(true),
    iniciarCambioContraseña: () => setModoCambioContraseña(true),
    formData,
    cambiarCampoPerfil,
    guardarPerfil,
    cancelarEdicion,
    passwordData,
    cambiarCampoContraseña,
    guardarContraseña,
    cancelarCambioContraseña
  };
}
