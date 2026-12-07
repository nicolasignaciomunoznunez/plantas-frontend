import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../services/authService', () => ({ authService: { getProfile: vi.fn(), actualizarPerfil: vi.fn() } }));
const { authService } = await import('../services/authService');
const { useAuthStore } = await import('./authStore');
const { getAuthCache } = await import('../utils/cache');

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: null, token: null, isAuthenticated: false, isLoading: false, perfilLoading: false, error: null });
});

describe('authStore', () => {
  it('login guarda usuario, token y caché', () => {
    useAuthStore.getState().login({ id: 1, rol: 'admin' }, 'tok');
    expect(useAuthStore.getState()).toMatchObject({ isAuthenticated: true, token: 'tok' });
    expect(getAuthCache()).toEqual({ id: 1, rol: 'admin' });
  });

  it('logout limpia todo y persiste el cambio', () => {
    useAuthStore.getState().login({ id: 1 }, 'tok');
    useAuthStore.getState().logout();
    expect(useAuthStore.getState()).toMatchObject({ user: null, token: null, isAuthenticated: false });
    expect(getAuthCache()).toBeNull();
    expect(JSON.parse(localStorage.getItem('auth-storage')).state.isAuthenticated).toBe(false);
  });

  it('solo persiste la sesión, no los estados de carga ni errores', () => {
    useAuthStore.getState().login({ id: 1 }, 'tok');
    useAuthStore.setState({ isLoading: true, error: 'x' });
    const guardado = JSON.parse(localStorage.getItem('auth-storage')).state;
    expect(Object.keys(guardado).sort()).toEqual(['isAuthenticated', 'token', 'user']);
  });

  it('tieneRol acepta un rol o una lista', () => {
    useAuthStore.getState().login({ id: 1, rol: 'tecnico' }, 't');
    expect(useAuthStore.getState().tieneRol('tecnico')).toBe(true);
    expect(useAuthStore.getState().tieneRol(['admin', 'tecnico'])).toBe(true);
    expect(useAuthStore.getState().tieneRol('admin')).toBe(false);
  });

  it('actualizar el perfil no toca isLoading (evita desmontar la app)', async () => {
    useAuthStore.getState().login({ id: 1, nombre: 'A' }, 't');
    let durante;
    authService.getProfile.mockImplementation(async () => {
      durante = useAuthStore.getState().isLoading;
      return { success: true, usuario: { id: 1, nombre: 'B' } };
    });
    await useAuthStore.getState().obtenerPerfilActualizado();
    expect(durante).toBe(false);
    expect(useAuthStore.getState().user.nombre).toBe('B');
  });

  it('actualizarPerfil combina los datos nuevos con el usuario actual', async () => {
    useAuthStore.getState().login({ id: 1, nombre: 'A', rol: 'admin' }, 't');
    authService.actualizarPerfil.mockResolvedValue({ success: true, usuario: { nombre: 'C' } });
    await useAuthStore.getState().actualizarPerfil({ nombre: 'C' });
    expect(useAuthStore.getState().user).toMatchObject({ nombre: 'C', rol: 'admin' });
  });
});
