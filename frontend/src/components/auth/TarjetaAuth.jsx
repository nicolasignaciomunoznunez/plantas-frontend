// Tarjeta blanca de las pantallas de acceso: título, error opcional, contenido y pie
export default function TarjetaAuth({ titulo, subtitulo, error, children, pie }) {
  return (
    <div className="bg-white rounded-2xl shadow-soft border border-secondary-100 overflow-hidden animate-fade-in-up">
      <div className="px-6 py-8 sm:px-8 sm:py-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-secondary-900 font-heading">
            {titulo}
          </h2>
          <p className="text-secondary-600 mt-2">
            {subtitulo}
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-xl flex items-center animate-fade-in">
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {children}
      </div>

      <div className="bg-secondary-50 px-6 py-6 border-t border-secondary-200 sm:px-8">
        <div className="text-center">
          {pie}
        </div>
      </div>
    </div>
  );
}
