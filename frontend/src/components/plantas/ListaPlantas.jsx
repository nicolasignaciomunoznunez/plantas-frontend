import { usePlantasStore } from '../../stores/plantasStore';
import TarjetaPlanta from './TarjetaPlanta';

export default function ListaPlantas({ plantas, onEditarPlanta, loading }) {
  const { eliminarPlanta } = usePlantasStore();

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta infraestructura?')) {
      try {
        await eliminarPlanta(id);
      } catch (error) {
        console.error('Error eliminando infraestructura:', error);
      }
    }
  };

  if (plantas.length === 0 && !loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-secondary-500 text-6xl mb-4">🏭</div>
        <h2 className="text-lg font-medium text-secondary-900 mb-2">No hay infraestructuras registradas</h2>
        <p className="text-secondary-500">Comienza agregando tu primera infraestructura al sistema.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {plantas.map((planta) => (
        <TarjetaPlanta
          key={planta.id}
          planta={planta}
          onEditar={() => onEditarPlanta(planta)}
          onEliminar={() => handleEliminar(planta.id)}
        />
      ))}
    </div>
  );
}