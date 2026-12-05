// Mensaje de éxito o error tras guardar
export default function MensajePerfil({ mensaje }) {
  if (!mensaje.texto) return null;
  return (
    <div className={`rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border backdrop-blur-sm ${
      mensaje.tipo === 'success' 
        ? 'bg-gradient-to-r from-success-50 to-success-50 border-success-200 text-success-700' 
        : 'bg-gradient-to-r from-error-50 to-error-50 border-error-200 text-error-700'
    }`}>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          mensaje.tipo === 'success' ? 'bg-success-100' : 'bg-error-100'
        }`}>
          <span className={`text-xs sm:text-sm font-bold ${
            mensaje.tipo === 'success' ? 'text-success-600' : 'text-error-500'
          }`}>
            {mensaje.tipo === 'success' ? '✓' : '!'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm sm:text-base truncate">{mensaje.texto}</p>
        </div>
      </div>
    </div>
  );
}
