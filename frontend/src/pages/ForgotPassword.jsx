import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';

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
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/images/infraexpertlogotr.png" alt="InfraExpert" className="h-16 w-auto mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-secondary-900 font-heading">¿Olvidaste tu contraseña?</h2>
          <p className="text-secondary-600 mt-2">
            Ingresa tu correo y te enviaremos un enlace para crear una nueva. El enlace vale 1 hora.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-soft border border-secondary-100 overflow-hidden">
          <div className="px-6 py-8 sm:px-8">
            {error && (
              <div className="mb-6 bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            {enviado ? (
              <div className="bg-success-50 border border-success-200 text-success-700 px-4 py-3 rounded-xl">
                {enviado} Revisa también la carpeta de spam.
              </div>
            ) : (
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-2">
                    Correo Electrónico
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full px-4 py-3 border border-secondary-300 rounded-xl placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-white"
                    placeholder="tu@empresa.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 px-4 rounded-xl font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Enviando...' : 'Enviar enlace'}
                </button>
              </form>
            )}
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
