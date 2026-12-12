import { clsx } from 'clsx';

/**
 * Pestañas para filtrar una lista (por estado, por ejemplo), con su conteo.
 * `pestanas`: [{ valor, etiqueta, conteo? }]. Son botones con aria-pressed, no navegación.
 */
export default function PestanasFiltro({ pestanas, valor, onCambiar, etiqueta = 'Filtrar por estado' }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex gap-5 overflow-x-auto px-4 sm:px-5 border-b border-secondary-200">
      {pestanas.map((p) => {
        const activa = valor === p.valor;
        return (
          <button
            key={p.valor}
            type="button"
            aria-pressed={activa}
            onClick={() => onCambiar(p.valor)}
            className={clsx(
              'flex items-center gap-1.5 whitespace-nowrap py-3 -mb-px border-b-2 text-sm font-semibold',
              activa ? 'border-primary-600 text-primary-700' : 'border-transparent text-secondary-600 hover:text-secondary-900'
            )}
          >
            {p.etiqueta}
            {p.conteo !== undefined && (
              <span className={clsx('rounded-full px-1.5 text-xs tabular-nums', activa ? 'bg-primary-100' : 'bg-secondary-100')}>
                {p.conteo}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
