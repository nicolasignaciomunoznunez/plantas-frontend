// Estructura de las pantallas de acceso: panel de marca a la izquierda (escritorio),
// logo arriba en móvil y el contenido centrado.

const manejarErrorLogo = (e) => {
  e.target.src = '/images/infraexpertlogotr.png';
};

export default function LayoutAuth({ subtituloMarca, puntos, subtituloMovil, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-white flex">
      {/* Panel de marca */}
      <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:items-center lg:bg-gradient-primary lg:text-white lg:p-12">
        <div className="max-w-md text-center">
          <div className="mb-8">
            <img
              src="/images/infraexpertlogotr.png"
              alt="InfraExpert"
              className="h-20 w-auto mx-auto mb-6"
              onError={manejarErrorLogo}
            />
            <h1 className="text-3xl font-bold mb-4 font-heading">InfraExpert</h1>
            <p className="text-primary-100 text-lg opacity-90">
              {subtituloMarca}
            </p>
          </div>

          <div className="space-y-4 text-primary-100">
            {puntos.map((punto) => (
              <div key={punto} className="flex items-center justify-center space-x-3">
                <div className="w-2 h-2 bg-success-400 rounded-full"></div>
                <span>{punto}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Logo móvil */}
          <div className="lg:hidden text-center mb-8">
            <img
              src="/images/infraexpertlogotr.png"
              alt="InfraExpert"
              className="h-16 w-auto mx-auto mb-4"
              onError={manejarErrorLogo}
            />
            <h1 className="text-2xl font-bold text-secondary-900 font-heading">InfraExpert</h1>
            <p className="text-secondary-600 text-sm mt-2">{subtituloMovil}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
