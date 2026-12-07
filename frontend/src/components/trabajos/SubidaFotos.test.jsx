import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SubidaFotos from './SubidaFotos';

describe('SubidaFotos con teclado', () => {
  it('el área de subida se activa con Enter y Espacio', () => {
    render(<SubidaFotos tipo="antes" onFotosChange={() => {}} />);
    const area = screen.getByRole('button', { name: 'Subir fotos antes del trabajo' });
    const input = screen.getByLabelText('Fotos antes del trabajo');
    const click = vi.spyOn(input, 'click').mockImplementation(() => {});

    fireEvent.keyDown(area, { key: 'Enter' });
    fireEvent.keyDown(area, { key: ' ' });
    expect(click).toHaveBeenCalledTimes(2);
  });
});
