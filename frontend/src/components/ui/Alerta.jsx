// Aviso de error o de éxito con botón para cerrarlo
const ESTILOS = {
  error: {
    caja: 'bg-error-50 border border-error-200 text-error-700',
    circulo: 'bg-error-100',
    detalle: 'text-error-600',
    boton: 'text-error-700 hover:text-error-800'
  },
  exito: {
    caja: 'bg-success-50 border border-success-200 text-success-700',
    circulo: 'bg-success-100',
    detalle: 'text-success-600',
    boton: 'text-success-700 hover:text-success-800'
  }
};

export default function Alerta({ tipo = 'error', titulo, detalle, onCerrar }) {
  const estilo = ESTILOS[tipo];

  return (
    <div className={`${estilo.caja} px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 shadow-sm`}>
      <div className={`w-5 h-5 sm:w-6 sm:h-6 ${estilo.circulo} rounded-full flex items-center justify-center flex-shrink-0`}>
        {tipo === 'error' ? (
          <span className="text-error-500 text-xs sm:text-sm font-bold">!</span>
        ) : (
          <svg className="w-3 h-3 sm:w-4 sm:h-4 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm sm:text-base">{titulo}</p>
        {detalle && <p className={`text-xs sm:text-sm ${estilo.detalle} truncate`}>{detalle}</p>}
      </div>
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          className={`${estilo.boton} font-medium text-xs sm:text-sm flex-shrink-0`}
        >
          Cerrar
        </button>
      )}
    </div>
  );
}
