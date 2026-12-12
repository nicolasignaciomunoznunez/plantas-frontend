import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import LayoutAuth from '../components/auth/LayoutAuth';
import TarjetaAuth from '../components/auth/TarjetaAuth';
import CampoAuth from '../components/auth/CampoAuth';
import BotonEnviarAuth from '../components/auth/BotonEnviarAuth';

// Pide el link de restablecimiento. El backend responde siempre lo mismo
// (no revela si el email existe), así que aquí también.
export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authService.forgotPassword(email.trim());
      setEnviado(response.message || 'Si el email existe, te enviamos un enlace para restablecer la contraseña.');
    } catch (error) {
      setError(error.response?.data?.message || 'No se pudo enviar la solicitud. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LayoutAuth>
      <TarjetaAuth
        titulo="Recupera tu contraseña"
        subtitulo="Escribe tu correo y te enviaremos un enlace para crear una nueva. El enlace vale 1 hora."
        exito={enviado && `${enviado} Revisa también la carpeta de spam.`}
        error={error}
        pie={<Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800">← Volver a iniciar sesión</Link>}
      >
        {!enviado && (
          <form className="space-y-5" onSubmit={handleSubmit}>
            <CampoAuth
              id="email"
              etiqueta="Correo"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@empresa.cl"
            />
            <BotonEnviarAuth cargando={isLoading} texto="Enviar enlace" textoCargando="Enviando..." />
          </form>
        )}
      </TarjetaAuth>
    </LayoutAuth>
  );
}
