import LayoutAuth from './LayoutAuth';
import TarjetaAuth from './TarjetaAuth';
import BotonEnviarAuth from './BotonEnviarAuth';

const PUNTOS = ['Cuenta creada exitosamente', 'Revisa tu correo electrónico', 'Ingresa el código de verificación'];

// Segundo paso del registro: ingresar el código enviado por email
export default function VerificacionCuenta({
  email,
  mensaje,
  error,
  codigo,
  onCambiarCodigo,
  onVerificar,
  onVolver,
  cargando,
  infoReenvio,
  segundosParaReenviar,
  reenviando,
  onReenviar
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onVerificar();
  };

  return (
    <LayoutAuth subtituloMarca="Verificación de Cuenta" puntos={PUNTOS} subtituloMovil="Verificación de Cuenta">
      <TarjetaAuth
        titulo="Verificar Cuenta"
        subtitulo={mensaje}
        error={error}
        pie={
      <button
        type="button"
        onClick={onVolver}
        className="font-medium text-primary-600 hover:text-primary-500 transition-colors inline-flex items-center group"
      >
        <svg className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver al registro
      </button>
        }
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label htmlFor="verificationCode" className="block text-sm font-medium text-secondary-700">
          Código de Verificación
        </label>
        <div className="relative">
          <input
            id="verificationCode"
            name="verificationCode"
            type="text"
            placeholder="Ingresa el código de 6 dígitos"
            required
            value={codigo}
            onChange={(e) => onCambiarCodigo(e.target.value)}
            className="block w-full px-4 py-3 border border-secondary-300 rounded-xl placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-center text-lg tracking-widest font-mono bg-white"
            maxLength={6}
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <svg className="h-5 w-5 text-secondary-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <p className="text-sm text-secondary-500">
          Revisa tu email <span className="font-medium text-primary-600">{email}</span> para el código de verificación
        </p>
      </div>

          <BotonEnviarAuth cargando={cargando} texto="Verificar Cuenta" textoCargando="Verificando..." />
        </form>

        {infoReenvio && (
          <p className="mt-4 text-sm text-secondary-600 text-center">{infoReenvio}</p>
        )}
        <p className="mt-4 text-center text-secondary-600">
          ¿No recibiste el código?{' '}
          <button
            type="button"
            onClick={onReenviar}
            disabled={reenviando || segundosParaReenviar > 0 || !email}
            className="font-medium text-primary-600 hover:text-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {reenviando
              ? 'Enviando...'
              : segundosParaReenviar > 0
                ? `Reenviar código (${segundosParaReenviar}s)`
                : 'Reenviar código'}
          </button>
        </p>
      </TarjetaAuth>
    </LayoutAuth>
  );
}
