import { contarPorRol } from '../../../domain/asignaciones';

// Totales de infraestructuras, técnicos y clientes
export default function EstadisticasAsignacion({ plantas, usuarios }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-primary-100 text-xs md:text-sm font-medium">Total Infraestructuras</p>
            <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">{plantas.length}</p>
          </div>
          <div className="text-2xl md:text-3xl">🏭</div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-orange-100 text-xs md:text-sm font-medium">Técnicos Activos</p>
            <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">
              {contarPorRol(usuarios, 'tecnico')}
            </p>
          </div>
          <div className="text-2xl md:text-3xl">👨‍🔧</div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-success-500 to-success-600 text-white rounded-2xl p-4 md:p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-success-100 text-xs md:text-sm font-medium">Clientes Activos</p>
            <p className="text-2xl md:text-3xl font-bold mt-1 md:mt-2">
              {contarPorRol(usuarios, 'cliente')}
            </p>
          </div>
          <div className="text-2xl md:text-3xl">👥</div>
        </div>
      </div>
    </div>
  );
}
