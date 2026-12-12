import TarjetaEstadistica from '../ui/TarjetaEstadistica';

// Resumen de mantenimientos. Pulsar una tarjeta filtra la lista por ese estado.
export default function TarjetasMetricasMantenimiento({ metricas, onMetricaClick }) {
  const proximos = metricas?.proximosVencimientos || 0;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <TarjetaEstadistica titulo="Total" valor={metricas?.total || 0} nota="Programados" />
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
        titulo="Próximos a vencer"
        valor={proximos}
        colorValor={proximos > 0 ? 'text-warning-700' : undefined}
        nota="En los próximos 7 días"
        onClick={onMetricaClick && (() => onMetricaClick('proximosVencimientos'))}
      />
    </div>
  );
}
