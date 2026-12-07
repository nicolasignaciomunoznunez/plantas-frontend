import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useDialogo } from './useDialogo';

function Dialogo({ onCerrar }) {
  const dialogo = useDialogo(true, onCerrar);
  return (
    <div {...dialogo.props}>
      <h2 id={dialogo.tituloId}>Editar planta</h2>
      <button type="button">Primero</button>
      <input aria-label="Nombre" />
      <button type="button" onClick={onCerrar}>Último</button>
    </div>
  );
}

function Pagina() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)}>Abrir</button>
      {abierto && <Dialogo onCerrar={() => setAbierto(false)} />}
    </>
  );
}

const tab = (shiftKey = false) => fireEvent.keyDown(document, { key: 'Tab', shiftKey });

describe('useDialogo', () => {
  it('expone rol de diálogo modal con el título como nombre', () => {
    render(<Dialogo onCerrar={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Editar planta' })).toHaveAttribute('aria-modal', 'true');
  });

  it('mueve el foco al diálogo al abrir', () => {
    render(<Dialogo onCerrar={() => {}} />);
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('atrapa Tab dentro del diálogo en ambos sentidos', () => {
    render(<Dialogo onCerrar={() => {}} />);
    const primero = screen.getByRole('button', { name: 'Primero' });
    const ultimo = screen.getByRole('button', { name: 'Último' });

    ultimo.focus();
    tab();
    expect(primero).toHaveFocus();

    tab(true);
    expect(ultimo).toHaveFocus();
  });

  it('cierra con Escape', () => {
    const onCerrar = vi.fn();
    render(<Dialogo onCerrar={onCerrar} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });

  it('devuelve el foco al botón que lo abrió al cerrar', () => {
    render(<Pagina />);
    const abrir = screen.getByRole('button', { name: 'Abrir' });
    abrir.focus();
    fireEvent.click(abrir);
    expect(screen.getByRole('dialog')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(abrir).toHaveFocus();
  });
});
