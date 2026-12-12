import LayoutAuth from './LayoutAuth';
import TarjetaAuth from './TarjetaAuth';
import BotonEnviarAuth from './BotonEnviarAuth';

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
    <LayoutAuth>
      <TarjetaAuth
        titulo="Verifica tu correo"
        subtitulo={<>Te enviamos un código de 6 dígitos a <span className="font-semibold text-secondary-900">{email}</span>.</>}
        exito={mensaje}
        error={error}
        pie={<button type="button" onClick={onVolver} className="font-semibold text-primary-700 hover:text-primary-800">← Volver al registro</button>}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="verificationCode" className="mb-1.5 block text-[13px] font-semibold text-secondary-700">Código</label>
            <input
              id="verificationCode"
              name="verificationCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={codigo}
              onChange={(e) => onCambiarCodigo(e.target.value)}
              className="input text-center font-mono text-lg tracking-[0.4em]"
              maxLength={6}
            />
          </div>
          <BotonEnviarAuth cargando={cargando} texto="Verificar" textoCargando="Verificando..." />
        </form>

        {infoReenvio && <p className="mt-4 text-center text-sm text-secondary-600">{infoReenvio}</p>}
        <p className="mt-4 text-center text-sm text-secondary-600">
          ¿No llegó?{' '}
          <button
            type="button"
            onClick={onReenviar}
            disabled={reenviando || segundosParaReenviar > 0 || !email}
            className="font-semibold text-primary-700 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {reenviando ? 'Enviando...' : segundosParaReenviar > 0 ? `Reenviar código (${segundosParaReenviar}s)` : 'Reenviar código'}
          </button>
          <span className="block text-xs text-secondary-500 mt-1">Revisa también la carpeta de spam.</span>
        </p>
      </TarjetaAuth>
    </LayoutAuth>
  );
}
