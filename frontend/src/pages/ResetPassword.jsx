import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authService } from '../services/authService';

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

  const inputClass = 'block w-full px-4 py-3 border border-secondary-300 rounded-xl placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-white';

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/images/infraexpertlogotr.png" alt="InfraExpert" className="h-16 w-auto mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-secondary-900 font-heading">Nueva contraseña</h2>
          <p className="text-secondary-600 mt-2">Elige una contraseña de al menos {LONGITUD_MINIMA} caracteres.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-soft border border-secondary-100 overflow-hidden">
          <div className="px-6 py-8 sm:px-8">
            {error && (
              <div className="mb-6 bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-xl">
                {error}
                {/expirado|inválido/i.test(error) && (
                  <div className="mt-2">
                    <Link to="/olvide-contrasena" className="font-medium underline">Pedir un enlace nuevo</Link>
                  </div>
                )}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-2">
                  Nueva contraseña
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-secondary-700 mb-2">
                  Confirmar contraseña
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-xl font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Guardando...' : 'Guardar contraseña'}
              </button>
            </form>
          </div>

          <div className="bg-secondary-50 px-6 py-6 border-t border-secondary-200 sm:px-8 text-center">
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
