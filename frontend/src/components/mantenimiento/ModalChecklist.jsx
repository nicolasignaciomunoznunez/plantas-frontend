import Modal from '../ui/Modal';
import ChecklistMantenimiento from './ChecklistMantenimiento';

// Checklist de un mantenimiento en un modal (antes se desplegaba dentro de la tarjeta)
export default function ModalChecklist({ mantenimiento, onCerrar }) {
  return (
    <Modal
      abierto={!!mantenimiento}
      onCerrar={onCerrar}
      titulo="Checklist"
      antetitulo={mantenimiento ? `#${mantenimiento.id}${mantenimiento.plantaNombre ? ` · ${mantenimiento.plantaNombre}` : ''}` : null}
      subtitulo={mantenimiento?.descripcion}
      ancho="md"
    >
      {mantenimiento && (
        <ChecklistMantenimiento mantenimientoId={mantenimiento.id} readonly={mantenimiento.estado === 'completado'} />
      )}
    </Modal>
  );
}
