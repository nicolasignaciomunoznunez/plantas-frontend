// Encabezado del perfil con avatar y acciones (editar / cambiar contraseña)
export default function EncabezadoPerfil({ nombre, mostrarAcciones, onEditar, onCambiarContraseña }) {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg border border-secondary-100">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sm:gap-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl sm:rounded-2xl flex items-center justify-center text-white text-lg sm:text-xl lg:text-2xl font-bold shadow-lg">
            {nombre ? nombre.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="space-y-1 sm:space-y-2 min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-secondary-800 to-primary-600 bg-clip-text text-transparent truncate">
              Mi Perfil
            </h1>
            <p className="text-secondary-500 flex items-center gap-2 text-xs sm:text-sm">
              <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></span>
              Gestiona tu información personal y seguridad
            </p>
          </div>
        </div>

        <div className="flex gap-2 sm:gap-3 w-full lg:w-auto mt-4 lg:mt-0">
          {mostrarAcciones && (
            <>
              <button
                onClick={onEditar}
                className="bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg flex items-center gap-1 sm:gap-2 flex-1 lg:flex-none justify-center text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className="hidden xs:inline">Editar</span>
                <span className="xs:hidden">Editar</span>
              </button>
              <button
                onClick={onCambiarContraseña}
                className="bg-white border border-secondary-300 text-secondary-700 px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl hover:bg-secondary-50 transition-all duration-200 font-medium shadow-sm flex items-center gap-1 sm:gap-2 flex-1 lg:flex-none justify-center text-sm sm:text-base"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span className="hidden xs:inline">Contraseña</span>
                <span className="xs:hidden">Pass</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
