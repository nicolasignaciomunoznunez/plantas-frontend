import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { authService } from '../services/authService';
import LayoutAuth from '../components/auth/LayoutAuth';
import TarjetaAuth from '../components/auth/TarjetaAuth';
import CampoAuth from '../components/auth/CampoAuth';
import BotonEnviarAuth from '../components/auth/BotonEnviarAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  // Mensaje que dejan otras pantallas (p. ej. contraseña restablecida o cuenta verificada)
  const avisoExito = location.state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await authService.login(email, password);
      
      if (response.success && response.usuario) {
        login(response.usuario, response.token);
        navigate('/dashboard');
      } else {
        setError(response.message || 'Error al iniciar sesión');
      }
    } catch (error) {
      // Cuenta sin verificar: llevar a la pantalla de verificación para pedir un código
      if (error.response?.data?.code === 'EMAIL_NO_VERIFICADO') {
        navigate('/register', { state: { verificarEmail: email } });
        return;
      }
      setError(error.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LayoutAuth>
      <TarjetaAuth
        titulo="Inicia sesión"
        subtitulo={<>¿No tienes cuenta? <Link to="/register" className="font-semibold text-primary-700 hover:text-primary-800">Regístrate</Link></>}
        exito={avisoExito}
        error={error}
      >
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
          <CampoAuth
            id="password"
            etiqueta="Contraseña"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            accion={<Link to="/olvide-contrasena" className="text-[13px] font-semibold text-primary-700 hover:text-primary-800">¿La olvidaste?</Link>}
          />
          <label className="flex items-center gap-2 text-sm text-secondary-700">
            <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500" />
            Recordar sesión
          </label>
          <BotonEnviarAuth cargando={isLoading} texto="Iniciar sesión" textoCargando="Iniciando sesión..." />
        </form>
      </TarjetaAuth>
    </LayoutAuth>
  );
}
