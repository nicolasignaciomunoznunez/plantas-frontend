import { usePlantasStore } from '../../stores/plantasStore';
import TarjetaPlanta from './TarjetaPlanta';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import DialogoConfirmacion from '../ui/DialogoConfirmacion';

export default function ListaPlantas({ plantas, onEditarPlanta, loading }) {
  const { eliminarPlanta } = usePlantasStore();
  const { confirmar, dialogo } = useConfirmacion();

  const handleEliminar = async (planta) => {
    const ok = await confirmar({
      titulo: `¿Eliminar ${planta.nombre}?`,
      mensaje: 'Se quitará del sistema junto con su asignación. Esta acción no se puede deshacer.',
      accion: 'Eliminar infraestructura',
      peligro: true,
    });
    if (ok) {
      try {
        await eliminarPlanta(planta.id);
      } catch (error) {
        if (import.meta.env.DEV) console.error('Error eliminando infraestructura:', error);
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
          onEliminar={() => handleEliminar(planta)}
        />
      ))}
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}