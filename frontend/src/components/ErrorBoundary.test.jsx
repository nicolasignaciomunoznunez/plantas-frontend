import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../services/monitoreo', () => ({ reportarError: vi.fn() }));
const { reportarError } = await import('../services/monitoreo');
const { default: ErrorBoundary } = await import('./ErrorBoundary');

function Explota() { throw new Error('boom'); }

describe('ErrorBoundary', () => {
  it('muestra el contenido normal si no hay error', () => {
    render(<ErrorBoundary><p>ok</p></ErrorBoundary>);
    expect(screen.getByText('ok')).toBeInTheDocument();
  });

  it('muestra un aviso con botón Recargar si un hijo falla', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary><Explota /></ErrorBoundary>);
    expect(screen.getByText('Algo salió mal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recargar' })).toBeInTheDocument();
    spy.mockRestore();
  });

  it('envía el error al monitoreo con el componentStack', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    reportarError.mockClear();
    render(<ErrorBoundary><Explota /></ErrorBoundary>);
    expect(reportarError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'boom' }),
      expect.objectContaining({ componentStack: expect.stringContaining('Explota') })
    );
    spy.mockRestore();
  });
});
