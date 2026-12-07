import ErrorCampo from '../ui/ErrorCampo';
import Spinner from '../ui/Spinner';

/**
 * Campo "infraestructura" del formulario de incidencias. Según el rol y las plantas
 * disponibles muestra: carga, aviso sin plantas, planta única fija o un selector.
 */
export default function SelectorPlantaIncidencia({ value, onChange, error, plantas, cargando, esCliente }) {
  const plantaSeleccionada = plantas.find(p => p.id === value);

  return (
    <div className="space-y-2">
      <label htmlFor="plantId" className="block text-sm font-medium text-secondary-700">
        infraestructura *
      </label>

      {cargando ? (
        <div className="px-3 sm:px-4 py-2 sm:py-3 bg-secondary-100 rounded-lg sm:rounded-xl text-secondary-500 text-sm sm:text-base text-center">
          <div className="flex items-center justify-center gap-2">
            <Spinner />
            Cargando infraestructuras...
          </div>
        </div>
      ) : esCliente && plantas.length === 0 ? (
        <div className="px-3 sm:px-4 py-2 sm:py-3 bg-warning-50 border border-warning-200 rounded-lg sm:rounded-xl text-warning-700 text-sm sm:text-base">
          No tienes infraestructuras asignadas. Contacta al administrador.
        </div>
      ) : esCliente && plantas.length === 1 ? (
        <div>
          <div className="px-3 sm:px-4 py-2 sm:py-3 bg-primary-50 border border-primary-200 rounded-lg sm:rounded-xl text-primary-700 text-sm sm:text-base">
            <div className="font-medium">{plantas[0]?.nombre}</div>
            <div className="text-xs text-primary-600">{plantas[0]?.ubicacion}</div>
          </div>
          <input
            type="hidden"
            name="plantId"
            value={plantas[0]?.id}
            onChange={onChange}
          />
          <p className="text-xs text-primary-600 mt-1">
            Esta es tu única infraestructura asignada
          </p>
        </div>
      ) : (
        <select
          id="plantId"
          name="plantId"
          required
          value={value}
          onChange={onChange}
          disabled={cargando}
          className={`w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
            error
              ? 'border-error-300 bg-error-50'
              : cargando
              ? 'border-secondary-300 bg-secondary-100 text-secondary-500'
              : 'border-secondary-300 hover:border-secondary-400'
          }`}
        >
          <option value="">{cargando ? 'Cargando...' : 'Seleccionar planta...'}</option>
          {plantas.map((planta) => (
            <option key={planta.id} value={planta.id}>
              {planta.nombre} - {planta.ubicacion}
            </option>
          ))}
        </select>
      )}

      <ErrorCampo mensaje={error} />

      {/* Información de la planta seleccionada */}
      {plantaSeleccionada && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-3 mt-2">
          <div className="flex items-center gap-2 text-sm text-success-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              <strong>{plantaSeleccionada.nombre}</strong> - {plantaSeleccionada.ubicacion}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
