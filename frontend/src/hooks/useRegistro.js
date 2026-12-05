import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/authService';
import { REGISTRO_VACIO, validarRegistro, datosRegistroParaEnviar } from '../domain/registro';

/**
 * Flujo de registro en dos pasos: crear la cuenta y verificar el código enviado por email.
 * `onVerificada({ conSesion })` se llama al verificar: con sesión iniciada si el backend
 * devolvió usuario y token, o sin ella para que la vista lleve al login.
 */
export function useRegistro({ onVerificada }) {
  const { login } = useAuthStore();
  const [formData, setFormData] = useState(REGISTRO_VACIO);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');

  const cambiarCampo = (name, value) => setFormData(prev => ({ ...prev, [name]: value }));

  const registrar = async () => {
    setError('');
    const errorValidacion = validarRegistro(formData);
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.register(datosRegistroParaEnviar(formData));
      if (response.success) {
        setSuccessMessage('Cuenta creada exitosamente. Revisa tu email para el código de verificación.');
        setShowVerification(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la cuenta');
    } finally {
      setIsLoading(false);
    }
  };

  const verificar = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await authService.verifyEmail(verificationCode);
      if (response.success) {
        if (response.user && response.token) {
          login(response.user, response.token);
          onVerificada({ conSesion: true });
        } else {
          onVerificada({ conSesion: false });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Código de verificación inválido');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formData,
    cambiarCampo,
    isLoading,
    error,
    successMessage,
    showVerification,
    volverAlRegistro: () => setShowVerification(false),
    verificationCode,
    setVerificationCode,
    registrar,
    verificar
  };
}
