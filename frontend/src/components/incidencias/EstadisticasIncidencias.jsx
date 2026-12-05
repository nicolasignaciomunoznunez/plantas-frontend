import TarjetaEstadistica from '../ui/TarjetaEstadistica';

const ICONOS = {
  total: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  pendientes: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  enProgreso: 'M13 10V3L4 14h7v7l9-11h-7z',
  resueltas: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  criticas: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z'
};

// Resumen por estado; pulsar una tarjeta filtra la lista por ese estado
export default function EstadisticasIncidencias({ estadisticas, onFiltrarEstado }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
      <TarjetaEstadistica
        titulo="Total Incidencias"
        valor={estadisticas.total}
        fondoIcono="bg-secondary-100"
        colorIcono="text-secondary-600"
        icono={ICONOS.total}
        onClick={() => onFiltrarEstado('todos')}
      />
      <TarjetaEstadistica
        titulo="Pendientes"
        valor={estadisticas.pendientes}
        colorValor="text-warning-700"
        fondoIcono="bg-warning-100"
        colorIcono="text-warning-700"
        icono={ICONOS.pendientes}
        onClick={() => onFiltrarEstado('pendiente')}
      />
      <TarjetaEstadistica
        titulo="En Progreso"
        valor={estadisticas.enProgreso}
        colorValor="text-primary-600"
        fondoIcono="bg-primary-100"
        colorIcono="text-primary-600"
        icono={ICONOS.enProgreso}
        onClick={() => onFiltrarEstado('en_progreso')}
      />
      <TarjetaEstadistica
        titulo="Resueltas"
        valor={estadisticas.resueltas}
        colorValor="text-success-600"
        fondoIcono="bg-success-100"
        colorIcono="text-success-600"
        icono={ICONOS.resueltas}
        onClick={() => onFiltrarEstado('resuelto')}
      />
      <TarjetaEstadistica
        titulo="Críticas"
        valor={estadisticas.criticas}
        colorValor="text-error-600"
        fondoIcono="bg-error-100"
        colorIcono="text-error-600"
        icono={ICONOS.criticas}
        nota="Requieren atención inmediata"
        borde="border-error-100"
      />
    </div>
  );
}
