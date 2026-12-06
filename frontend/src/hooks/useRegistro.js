import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/authService';
import { REGISTRO_VACIO, SEGUNDOS_ENTRE_REENVIOS, validarRegistro, datosRegistroParaEnviar } from '../domain/registro';

/**
 * Flujo de registro en dos pasos: crear la cuenta y verificar el código enviado por email.
 * - `emailPorVerificar`: si viene del login con una cuenta sin verificar, se abre directo la verificación.
 * - `onVerificada({ conSesion })`: al verificar, con sesión iniciada si el backend devolvió
 *   usuario y token, o sin ella para que la vista lleve al login.
 */
export function useRegistro({ emailPorVerificar = '', onVerificada }) {
  const { login } = useAuthStore();
  const [formData, setFormData] = useState({ ...REGISTRO_VACIO, email: emailPorVerificar });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showVerification, setShowVerification] = useState(Boolean(emailPorVerificar));
  const [verificationCode, setVerificationCode] = useState('');
  const [resendInfo, setResendInfo] = useState(
    emailPorVerificar ? 'Tu cuenta aún no está verificada. Pide un código nuevo si no tienes uno vigente.' : ''
  );
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  // Cuenta regresiva para volver a pedir el código
  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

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
        if (response.emailEnviado === false) {
          setResendInfo('Tu cuenta fue creada, pero no pudimos enviar el código. Pulsa "Reenviar código".');
        } else {
          setSuccessMessage('Cuenta creada exitosamente. Revisa tu email para el código de verificación.');
          setResendCooldown(SEGUNDOS_ENTRE_REENVIOS);
        }
        setShowVerification(true);
      }
    } catch (err) {
      // Cuenta ya creada pero sin verificar: ir directo a la verificación
      if (err.response?.data?.code === 'EMAIL_NO_VERIFICADO') {
        setResendInfo(err.response.data.message);
        setShowVerification(true);
        return;
      }
      setError(err.response?.data?.message || 'Error al crear la cuenta');
    } finally {
      setIsLoading(false);
    }
  };

  const verificar = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await authService.verifyEmail(verificationCode, formData.email);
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

  const reenviarCodigo = async () => {
    if (!formData.email || resendCooldown > 0) return;
    setIsResending(true);
    setError('');
    try {
      const response = await authService.resendVerificationCode(formData.email);
      setResendInfo(response.message || 'Si la cuenta existe y no está verificada, enviamos un nuevo código.');
      setResendCooldown(SEGUNDOS_ENTRE_REENVIOS);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo reenviar el código. Intenta nuevamente.');
    } finally {
      setIsResending(false);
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
    verificar,
    resendInfo,
    resendCooldown,
    isResending,
    reenviarCodigo
  };
}
