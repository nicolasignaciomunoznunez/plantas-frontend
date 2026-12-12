import TarjetaEstadistica from '../ui/TarjetaEstadistica';

// Resumen de mantenimientos. Pulsar una tarjeta filtra la lista por ese estado.
export default function TarjetasMetricasMantenimiento({ metricas, atrasados = 0, onMetricaClick }) {
  const proximos = metricas?.proximosVencimientos || 0;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <TarjetaEstadistica
        titulo="Pendientes"
        valor={metricas?.pendientes || 0}
        nota="Por iniciar"
        onClick={onMetricaClick && (() => onMetricaClick('pendientes'))}
      />
      <TarjetaEstadistica
        titulo="En progreso"
        valor={metricas?.enProgreso || 0}
        nota="En ejecución"
        onClick={onMetricaClick && (() => onMetricaClick('enProgreso'))}
      />
      <TarjetaEstadistica
        titulo="Atrasados"
        valor={atrasados}
        colorValor={atrasados > 0 ? 'text-warning-700' : undefined}
        nota={atrasados > 0 ? 'Pasó su fecha programada' : 'Todo al día'}
      />
      <TarjetaEstadistica
        titulo="Próximos 7 días"
        valor={proximos}
        nota="Programados esta semana"
        onClick={onMetricaClick && (() => onMetricaClick('proximosVencimientos'))}
      />
    </div>
  );
}
