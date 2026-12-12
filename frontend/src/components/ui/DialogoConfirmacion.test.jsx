import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import DialogoConfirmacion from './DialogoConfirmacion';
import Modal from './Modal';

function Prueba({ onRespuesta, onCerrarModal = () => {} }) {
  const { confirmar, dialogo } = useConfirmacion();
  const pedir = async () => onRespuesta(await confirmar({ titulo: '¿Eliminar Planta Norte?', accion: 'Eliminar planta', peligro: true }));
  return (
    <>
      <Modal abierto onCerrar={onCerrarModal} titulo="Detalle">
        <button type="button" onClick={pedir}>Eliminar</button>
      </Modal>
      <DialogoConfirmacion {...dialogo} />
    </>
  );
}

describe('DialogoConfirmacion con useConfirmacion', () => {
  it('resuelve true al confirmar y se cierra', async () => {
    const onRespuesta = vi.fn();
    render(<Prueba onRespuesta={onRespuesta} />);
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByRole('alertdialog', { name: '¿Eliminar Planta Norte?' })).toBeInTheDocument();
    // El foco parte en Cancelar para no borrar por accidente
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar planta' }));
    await vi.waitFor(() => expect(onRespuesta).toHaveBeenCalledWith(true));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('Escape cierra solo la confirmación, no el modal de abajo', async () => {
    const onRespuesta = vi.fn();
    const onCerrarModal = vi.fn();
    render(<Prueba onRespuesta={onRespuesta} onCerrarModal={onCerrarModal} />);
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    await vi.waitFor(() => expect(onRespuesta).toHaveBeenCalledWith(false));
    expect(onCerrarModal).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCerrarModal).toHaveBeenCalled();
  });
});
