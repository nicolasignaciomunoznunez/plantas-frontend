import { contarPorRol } from '../../../domain/asignaciones';
import TarjetaEstadistica from '../../ui/TarjetaEstadistica';

// Totales de infraestructuras, técnicos y clientes
export default function EstadisticasAsignacion({ plantas, usuarios }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      <TarjetaEstadistica titulo="Infraestructuras" valor={plantas.length} />
      <TarjetaEstadistica titulo="Técnicos" valor={contarPorRol(usuarios, 'tecnico')} />
      <TarjetaEstadistica titulo="Clientes" valor={contarPorRol(usuarios, 'cliente')} />
    </div>
  );
}
