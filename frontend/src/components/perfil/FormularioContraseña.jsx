// Formulario para cambiar la contraseña
export default function FormularioContraseña({ passwordData, onCambiarCampo, onGuardar, onCancelar, loading }) {
  const handleChange = (e) => onCambiarCampo(e.target.name, e.target.value);
  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar();
  };

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 shadow-lg border border-secondary-100">
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-error-100 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 sm:w-5 sm:h-5 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-secondary-900">Cambiar Contraseña</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="space-y-3 sm:space-y-4">
          <div className="space-y-2">
            <label htmlFor="perfil-password-actual" className="block text-sm font-medium text-secondary-700 mb-2">
              Contraseña Actual
            </label>
            <input
              id="perfil-password-actual"
              type="password"
              name="contraseñaActual"
              value={passwordData.contraseñaActual}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-secondary-50 text-sm sm:text-base"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="perfil-password-nueva" className="block text-sm font-medium text-secondary-700 mb-2">
              Nueva Contraseña
            </label>
            <input
              id="perfil-password-nueva"
              type="password"
              name="nuevaContraseña"
              value={passwordData.nuevaContraseña}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-secondary-50 text-sm sm:text-base"
              required
              minLength="6"
            />
            <p className="text-xs sm:text-sm text-secondary-500">Mínimo 6 caracteres</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="perfil-password-confirmar" className="block text-sm font-medium text-secondary-700 mb-2">
              Confirmar Nueva Contraseña
            </label>
            <input
              id="perfil-password-confirmar"
              type="password"
              name="confirmarContraseña"
              value={passwordData.confirmarContraseña}
              onChange={handleChange}
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-secondary-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-secondary-50 text-sm sm:text-base"
              required
              minLength="6"
            />
          </div>
        </div>

        <div className="flex gap-2 sm:gap-3 pt-4 flex-col xs:flex-row">
          <button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-error-500 to-error-600 text-white px-4 sm:px-6 lg:px-8 py-2 sm:py-3 rounded-lg sm:rounded-xl hover:from-error-600 hover:to-error-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 sm:gap-2 justify-center text-sm sm:text-base flex-1"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span className="hidden xs:inline">Cambiando...</span>
                <span className="xs:hidden">Cambiando...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="hidden xs:inline">Cambiar Contraseña</span>
                <span className="xs:hidden">Cambiar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancelar}
            disabled={loading}
            className="bg-white border border-secondary-300 text-secondary-700 px-4 sm:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl hover:bg-secondary-50 transition-all duration-200 font-medium shadow-sm disabled:opacity-50 flex items-center gap-1 sm:gap-2 justify-center text-sm sm:text-base flex-1"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="hidden xs:inline">Cancelar</span>
            <span className="xs:hidden">Cancelar</span>
          </button>
        </div>
      </form>
    </div>
  );
}
