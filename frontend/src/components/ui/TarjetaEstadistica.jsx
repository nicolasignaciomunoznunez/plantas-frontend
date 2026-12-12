import { clsx } from 'clsx';

// Tarjeta de métrica: etiqueta, número grande y una línea de contexto.
// Todas se ven iguales; el color va solo en el número cuando hay algo que atender
// (colorValor, por ejemplo 'text-error-700'). Con onClick se vuelve un botón.
export default function TarjetaEstadistica({
  titulo,
  valor,
  colorValor = 'text-secondary-900',
  nota,
  colorNota = 'text-secondary-500',
  onClick,
  activa = false,
}) {
  const contenido = (
    <>
      <span className="block text-[13px] font-medium text-secondary-500">{titulo}</span>
      <span className={clsx('block mt-1 text-2xl sm:text-3xl font-bold tabular-nums', colorValor)}>{valor}</span>
      {nota && <span className={clsx('block mt-0.5 text-xs sm:text-[13px] truncate', colorNota)}>{nota}</span>}
    </>
  );
  const clases = clsx(
    'stat-card block w-full text-left min-w-0',
    activa && 'border-primary-500 ring-1 ring-primary-500'
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={activa} className={clsx(clases, 'hover:border-secondary-300 transition-colors')}>
        {contenido}
      </button>
    );
  }
  return <div className={clases}>{contenido}</div>;
}
