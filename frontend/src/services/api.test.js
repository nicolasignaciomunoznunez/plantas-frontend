import { describe, it, expect, beforeEach, vi } from 'vitest';
import { api } from './api';
import { useAuthStore } from '../stores/authStore';

// Adaptador falso: responde con el status indicado sin salir a la red
const responderCon = (status) => {
  api.defaults.adapter = (config) =>
    status < 400
      ? Promise.resolve({ data: {}, status, statusText: 'OK', headers: {}, config })
      : Promise.reject(Object.assign(new Error(`HTTP ${status}`), {
          config,
          response: { status, data: {}, headers: {}, config },
        }));
};

const esperar = () => new Promise((r) => setTimeout(r, 20));

describe('api: manejo de 401', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: { id: 1, rol: 'admin' }, token: 't', isAuthenticated: true, isLoading: false });
  });

  it('agrega el token Bearer guardado', async () => {
    localStorage.setItem('auth-storage', JSON.stringify({ state: { token: 'abc' } }));
    const spy = vi.fn((config) => Promise.resolve({ data: {}, status: 200, headers: {}, config }));
    api.defaults.adapter = spy;
    await api.get('/plantas');
    expect(spy.mock.calls[0][0].headers.Authorization).toBe('Bearer abc');
  });

  it('un 401 en una ruta protegida cierra sesión y va a #/login', async () => {
    responderCon(401);
    await expect(api.get('/plantas')).rejects.toThrow();
    await esperar();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(window.location.hash).toBe('#/login');
  });

  it('un 401 al verificar sesión no redirige (visitante de la landing)', async () => {
    responderCon(401);
    await expect(api.get('/auth/verificar-autenticacion')).rejects.toThrow();
    await esperar();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(window.location.hash).toBe('');
  });

  it('un 401 en el login no redirige (credenciales inválidas)', async () => {
    responderCon(401);
    await expect(api.post('/auth/iniciar-sesion', {})).rejects.toThrow();
    await esperar();
    expect(window.location.hash).toBe('');
  });

  it('un 500 no cierra sesión', async () => {
    responderCon(500);
    await expect(api.get('/plantas')).rejects.toThrow();
    await esperar();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });
});
