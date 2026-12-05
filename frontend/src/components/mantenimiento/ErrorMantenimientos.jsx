// Aviso de error de carga con opción de reintentar
export default function ErrorMantenimientos({ error, onReintentar }) {
  return (
    <div className="bg-error-50 border border-error-200 text-error-700 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-sm">
      <div className="w-6 h-6 bg-error-100 rounded-full flex items-center justify-center flex-shrink-0">
        <span className="text-error-500 text-sm font-bold">!</span>
      </div>
      <div className="flex-1">
        <p className="font-medium">Error al cargar mantenimientos</p>
        <p className="text-sm text-error-600">{error}</p>
      </div>
      <button
        onClick={onReintentar}
        className="text-error-700 hover:text-error-800 font-medium text-sm"
      >
        Reintentar
      </button>
    </div>
  );
}
