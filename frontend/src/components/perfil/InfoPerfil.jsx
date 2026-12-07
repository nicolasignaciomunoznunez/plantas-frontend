import { formatearFechaPerfil, obtenerIconoRol } from '../../domain/perfil';

// Tarjetas de solo lectura: información personal y de la cuenta
export default function InfoPerfil({ user }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">

      {/* Información Personal */}
      <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg border border-secondary-100">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-secondary-900">Información Personal</h3>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <div className="flex justify-between items-center p-3 sm:p-4 bg-gradient-to-r from-primary-50 to-primary-50 rounded-lg sm:rounded-xl border border-primary-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Nombre:</span>
              <span className="text-secondary-900 text-base sm:text-lg font-semibold truncate">{user.nombre}</span>
            </div>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 sm:p-4 bg-gradient-to-r from-success-50 to-success-50 rounded-lg sm:rounded-xl border border-success-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Email:</span>
              <span className="text-secondary-900 text-base sm:text-lg font-semibold truncate">{user.email}</span>
            </div>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-success-100 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 sm:p-4 bg-secondary-50 rounded-lg sm:rounded-xl border border-secondary-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Rol:</span>
              <span className="text-base sm:text-lg font-semibold truncate">{obtenerIconoRol(user.rol)} {user.rol}</span>
            </div>
            <div className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium shadow-sm flex-shrink-0 ml-2 ${
              user.rol === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
              user.rol === 'tecnico' ? 'bg-primary-100 text-primary-700 border border-primary-200' :
              'bg-success-100 text-success-700 border border-success-200'
            }`}>
              {user.rol}
            </div>
          </div>
        </div>
      </div>

      {/* Información de Cuenta */}
      <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg border border-secondary-100">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-secondary-900">Información de Cuenta</h3>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <div className="flex justify-between items-center p-3 sm:p-4 bg-gradient-to-r from-warning-50 to-warning-50 rounded-lg sm:rounded-xl border border-warning-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Estado:</span>
              <span className={`flex items-center gap-2 text-base sm:text-lg font-semibold ${
                user.estaVerificado ? 'text-success-600' : 'text-warning-700'
              }`}>
                <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${
                  user.estaVerificado ? 'bg-success-400' : 'bg-warning-400'
                }`}></span>
                {user.estaVerificado ? 'Verificado' : 'Pendiente'}
              </span>
            </div>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-warning-100 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
              {user.estaVerificado ? (
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-warning-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              ) : (
                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-warning-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center p-3 sm:p-4 bg-gradient-to-r from-primary-50 to-primary-50 rounded-lg sm:rounded-xl border border-primary-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Miembro desde:</span>
              <span className="text-secondary-900 text-base sm:text-lg font-semibold">
                {formatearFechaPerfil(user.creadoEn)}
              </span>
            </div>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 sm:p-4 bg-gradient-to-r from-error-50 to-error-50 rounded-lg sm:rounded-xl border border-error-100">
            <div className="min-w-0">
              <span className="text-secondary-700 font-medium block text-sm sm:text-base">Último acceso:</span>
              <span className="text-secondary-900 text-base sm:text-lg font-semibold">
                {formatearFechaPerfil(user.ultimoInicioSesion)}
              </span>
            </div>
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-error-100 rounded-lg flex items-center justify-center flex-shrink-0 ml-2">
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
