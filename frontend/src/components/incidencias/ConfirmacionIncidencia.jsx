// Confirmación tras guardar: reemplaza el formulario hasta que el modal se cierra
export default function ConfirmacionIncidencia({ exito, descargandoPDF, onDescargarPDF, onCerrar }) {
  return (
    <div className="p-6 sm:p-10 flex flex-col items-center text-center gap-4" role="status" aria-live="polite">
      <div className="w-16 h-16 rounded-full bg-success-100 flex items-center justify-center">
        <svg className="w-9 h-9 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div>
        <h3 className="text-xl font-bold text-secondary-900">{exito.titulo}</h3>
        <p className="mt-1 text-sm text-secondary-600">{exito.detalle}</p>
        {exito.aviso && (
          <p className="mt-3 text-sm text-warning-800 bg-warning-50 border border-warning-200 rounded-lg px-3 py-2">{exito.aviso}</p>
        )}
      </div>
      <div className="flex flex-col xs:flex-row gap-2 w-full xs:w-auto">
        {exito.resuelta && (
          <button
            type="button"
            onClick={onDescargarPDF}
            disabled={descargandoPDF}
            className="px-5 py-2.5 text-sm font-medium text-white bg-success-600 hover:bg-success-700 rounded-lg disabled:opacity-50"
          >
            {descargandoPDF ? 'Descargando...' : 'Descargar reporte PDF'}
          </button>
        )}
        <button
          type="button"
          onClick={onCerrar}
          className="px-5 py-2.5 text-sm font-medium text-secondary-700 bg-white hover:bg-secondary-50 border border-secondary-300 rounded-lg"
        >
          Cerrar
        </button>
      </div>
      <p className="text-xs text-secondary-500">Esta ventana se cerrará automáticamente.</p>
    </div>
  );
}
