import { clsx } from 'clsx';

/**
 * Grupo de opciones cortas como botones unidos (radio buttons reales por dentro).
 * `opciones`: [{ value, label }]. `onChange` recibe un evento con name y value,
 * igual que un <select>, para usarlo con los mismos handleChange.
 */
export default function OpcionesSegmentadas({ name, etiqueta, opciones, value, onChange, ayuda }) {
  return (
    <fieldset>
      <legend className="mb-1.5 block text-[13px] font-semibold text-secondary-700">{etiqueta}</legend>
      <div className="grid rounded-lg border border-secondary-300 overflow-hidden" style={{ gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` }}>
        {opciones.map((opcion, i) => {
          const activa = value === opcion.value;
          return (
            <label
              key={opcion.value}
              className={clsx(
                'relative flex min-h-[40px] cursor-pointer items-center justify-center px-2 text-sm text-center',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-primary-500',
                i > 0 && 'border-l border-secondary-300',
                activa ? 'bg-primary-50 font-semibold text-primary-800' : 'bg-white text-secondary-600 hover:bg-secondary-50'
              )}
            >
              <input
                type="radio"
                name={name}
                value={opcion.value}
                checked={activa}
                onChange={onChange}
                className="sr-only"
              />
              {opcion.label}
            </label>
          );
        })}
      </div>
      {ayuda && <p className="mt-1.5 text-xs text-secondary-500">{ayuda}</p>}
    </fieldset>
  );
}
