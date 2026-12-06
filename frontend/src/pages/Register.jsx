import { useLocation, useNavigate } from 'react-router-dom';
import { useRegistro } from '../hooks/useRegistro';
import FormularioRegistro from '../components/auth/FormularioRegistro';
import VerificacionCuenta from '../components/auth/VerificacionCuenta';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const registro = useRegistro({
    // Desde el login con una cuenta sin verificar llega { verificarEmail: email }
    emailPorVerificar: location.state?.verificarEmail || '',
    onVerificada: ({ conSesion }) => {
      if (conSesion) {
        navigate('/');
      } else {
        navigate('/login', {
          state: { message: 'Cuenta verificada exitosamente. Ya puedes iniciar sesión.' }
        });
      }
    }
  });

  if (registro.showVerification) {
    return (
      <VerificacionCuenta
        email={registro.formData.email}
        mensaje={registro.successMessage}
        error={registro.error}
        codigo={registro.verificationCode}
        onCambiarCodigo={registro.setVerificationCode}
        onVerificar={registro.verificar}
        onVolver={registro.volverAlRegistro}
        cargando={registro.isLoading}
        infoReenvio={registro.resendInfo}
        segundosParaReenviar={registro.resendCooldown}
        reenviando={registro.isResending}
        onReenviar={registro.reenviarCodigo}
      />
    );
  }

  return (
    <FormularioRegistro
      formData={registro.formData}
      onCambiarCampo={registro.cambiarCampo}
      onRegistrar={registro.registrar}
      error={registro.error}
      cargando={registro.isLoading}
    />
  );
}
