import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authService } from '../services/authService';
import LayoutAuth from '../components/auth/LayoutAuth';
import TarjetaAuth from '../components/auth/TarjetaAuth';
import CampoAuth from '../components/auth/CampoAuth';
import BotonEnviarAuth from '../components/auth/BotonEnviarAuth';

const LONGITUD_MINIMA = 8;

// Llega desde el link del email: #/restablecer-contrasena/:token
export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < LONGITUD_MINIMA) {
      setError(`La contraseña debe tener al menos ${LONGITUD_MINIMA} caracteres`);
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(token, password);
      navigate('/login', {
        state: { message: 'Contraseña restablecida. Ya puedes iniciar sesión.', type: 'success' }
      });
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo restablecer la contraseña.');
    } finally {
      setIsLoading(false);
    }
  };

  const enlaceVencido = /expirado|inválido/i.test(error);

  return (
    <LayoutAuth>
      <TarjetaAuth
        titulo="Crea una contraseña nueva"
        subtitulo={`Usa al menos ${LONGITUD_MINIMA} caracteres.`}
        error={error && (
          <>
            {error}
            {enlaceVencido && <> <Link to="/olvide-contrasena" className="font-semibold underline">Pide un enlace nuevo</Link>.</>}
          </>
        )}
        pie={<Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800">← Volver a iniciar sesión</Link>}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <CampoAuth id="password" etiqueta="Contraseña nueva" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <CampoAuth id="confirmPassword" etiqueta="Repite la contraseña" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          <BotonEnviarAuth cargando={isLoading} texto="Guardar contraseña" textoCargando="Guardando..." />
        </form>
      </TarjetaAuth>
    </LayoutAuth>
  );
}
