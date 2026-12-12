import { clsx } from 'clsx';
import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

/**
 * Campo "Planta" del formulario de incidencias. Según el rol y las plantas
 * disponibles muestra: carga, aviso sin plantas, planta única fija o un selector.
 */
export default function SelectorPlantaIncidencia({ value, onChange, error, plantas, cargando, esCliente }) {
  if (cargando) {
    return (
      <Campo id="plantId" etiqueta="Planta">
        <div className="input flex items-center gap-2 text-secondary-500"><Spinner /> Cargando plantas...</div>
      </Campo>
    );
  }
  if (esCliente && plantas.length === 0) {
    return (
      <Campo id="plantId" etiqueta="Planta">
        <p className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2.5 text-sm text-warning-800">
          No tienes infraestructuras asignadas. Contacta al administrador.
        </p>
      </Campo>
    );
  }
  if (esCliente && plantas.length === 1) {
    return (
      <Campo id="plantId" etiqueta="Planta" ayuda="Esta es tu única infraestructura asignada">
        <div className="input bg-secondary-50">
          <span className="font-medium">{plantas[0]?.nombre}</span>
          {plantas[0]?.ubicacion && <span className="text-secondary-500"> · {plantas[0].ubicacion}</span>}
        </div>
        <input type="hidden" id="plantId" name="plantId" value={plantas[0]?.id} onChange={onChange} />
      </Campo>
    );
  }
  return (
    <Campo id="plantId" etiqueta="Planta" error={error}>
      <select
        id="plantId"
        name="plantId"
        required
        value={value}
        onChange={onChange}
        className={clsx('input', error && 'input-error')}
      >
        <option value="">Elige una planta</option>
        {plantas.map((planta) => (
          <option key={planta.id} value={planta.id}>
            {planta.nombre}{planta.ubicacion ? ` · ${planta.ubicacion}` : ''}
          </option>
        ))}
      </select>
    </Campo>
  );
}
