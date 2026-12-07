// Tarjeta de métrica con valor e icono. Si recibe onClick, se puede pulsar (por ejemplo para filtrar).
export default function TarjetaEstadistica({
  titulo,
  valor,
  colorValor = 'text-secondary-900',
  fondoIcono,
  colorIcono,
  icono,
  nota,
  borde = 'border-secondary-100',
  onClick
}) {
  return (
    <div
      className={`bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border ${borde} hover:shadow-md transition-shadow duration-200${onClick ? ' cursor-pointer' : ''}`}
      onClick={onClick}
      {...(onClick && {
        role: 'button',
        tabIndex: 0,
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick(e);
          }
        },
      })}
    >
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-secondary-600">{titulo}</p>
          <p className={`text-xl sm:text-2xl lg:text-3xl font-bold ${colorValor} mt-1 sm:mt-2`}>{valor}</p>
          {nota && <p className="text-xs text-error-500 mt-1 hidden sm:block">{nota}</p>}
        </div>
        <div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 ${fondoIcono} rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0 ml-2`}>
          <svg aria-hidden="true" className={`w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 ${colorIcono}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icono} />
          </svg>
        </div>
      </div>
    </div>
  );
}
