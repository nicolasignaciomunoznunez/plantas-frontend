// Contenido de una pantalla de acceso: título, aviso de error o éxito, formulario y pie con enlaces
export default function TarjetaAuth({ titulo, subtitulo, error, exito, children, pie }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-900">{titulo}</h1>
      {subtitulo && <p className="mt-1.5 text-sm text-secondary-600">{subtitulo}</p>}

      {exito && !error && (
        <div role="status" className="mt-6 rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700">{exito}</div>
      )}
      {error && (
        <div role="alert" className="mt-6 rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">{error}</div>
      )}

      <div className="mt-7">{children}</div>

      {pie && <div className="mt-6 text-center text-sm text-secondary-600">{pie}</div>}
    </div>
  );
}
