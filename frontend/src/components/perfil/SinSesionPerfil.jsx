// Aviso cuando se entra al perfil sin haber iniciado sesión
export default function SinSesionPerfil({ onIrALogin }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="bg-white rounded-2xl p-6 sm:p-8 text-center shadow-lg border border-secondary-100 max-w-md w-full">
        <div className="text-4xl sm:text-6xl mb-4">🔒</div>
        <h2 className="text-xl sm:text-2xl font-bold text-secondary-900 mb-2">No autenticado</h2>
        <p className="text-secondary-600 mb-6 text-sm sm:text-base">Inicia sesión para ver tu perfil</p>
        <button 
          onClick={onIrALogin}
          className="bg-primary-500 text-white px-6 py-3 rounded-xl hover:bg-primary-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg w-full sm:w-auto"
        >
          Ir a Iniciar Sesión
        </button>
      </div>
    </div>
  );
}
