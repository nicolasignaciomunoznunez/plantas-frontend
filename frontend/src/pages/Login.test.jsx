import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('../services/authService', () => ({ authService: { login: vi.fn() } }));
const { authService } = await import('../services/authService');
const { useAuthStore } = await import('../stores/authStore');
const { default: Login } = await import('./Login');

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<p>dashboard</p>} />
      </Routes>
    </MemoryRouter>
  );
  fireEvent.change(document.getElementById('email'), { target: { value: 'tec@infra.cl' } });
  fireEvent.change(document.getElementById('password'), { target: { value: 'secreta' } });
  fireEvent.submit(document.querySelector('form'));
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false });
});

describe('Login', () => {
  it('inicia sesión, guarda el token y va al dashboard', async () => {
    authService.login.mockResolvedValue({ success: true, usuario: { id: 1, rol: 'tecnico' }, token: 'tok' });
    renderLogin();
    expect(await screen.findByText('dashboard')).toBeInTheDocument();
    expect(authService.login).toHaveBeenCalledWith('tec@infra.cl', 'secreta');
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, token: 'tok' });
  });

  it('muestra el mensaje del backend si las credenciales son inválidas', async () => {
    authService.login.mockRejectedValue({ response: { data: { message: 'Credenciales inválidas' } } });
    renderLogin();
    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument();
    await waitFor(() => expect(useAuthStore.getState().isAuthenticated).toBe(false));
  });
});
