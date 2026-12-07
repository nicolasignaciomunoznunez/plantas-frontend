import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiMock, respuesta, resetApiMock } from '../test/mockApi';

vi.mock('./api', async () => ({ api: (await import('../test/mockApi')).apiMock }));

const { authService } = await import('./authService');
const { getAuthCache, clearAuthCache } = await import('../utils/cache');

beforeEach(() => { resetApiMock(); clearAuthCache(); });

describe('authService', () => {
  it('login guarda el usuario en caché', async () => {
    respuesta.data = { success: true, usuario: { id: 1 }, token: 't' };
    const r = await authService.login('a@b.cl', 'x');
    expect(apiMock.post).toHaveBeenCalledWith('/auth/iniciar-sesion', { email: 'a@b.cl', password: 'x' });
    expect(r.token).toBe('t');
    expect(getAuthCache()).toEqual({ id: 1 });
  });

  it('checkAuth usa la caché si existe', async () => {
    respuesta.data = { success: true, usuario: { id: 1 } };
    await authService.checkAuth();
    await authService.checkAuth();
    expect(apiMock.get).toHaveBeenCalledTimes(1);
  });

  it('checkAuth({ forzar: true }) consulta siempre al backend', async () => {
    respuesta.data = { success: true, usuario: { id: 1 } };
    await authService.checkAuth();
    await authService.checkAuth({ forzar: true });
    expect(apiMock.get).toHaveBeenCalledTimes(2);
  });

  it('checkAuth devuelve el status HTTP cuando falla', async () => {
    apiMock.get.mockRejectedValueOnce(Object.assign(new Error('401'), { response: { status: 401, data: {} } }));
    const r = await authService.checkAuth({ forzar: true });
    expect(r).toMatchObject({ success: false, status: 401 });
  });

  it('logout limpia la caché aunque el backend no responda', async () => {
    respuesta.data = { success: true, usuario: { id: 1 } };
    await authService.login('a', 'b');
    apiMock.post.mockRejectedValueOnce(new Error('Network Error'));
    const r = await authService.logout();
    expect(r.success).toBe(true);
    expect(getAuthCache()).toBeNull();
  });

  it('actualizarRolUsuario envía nuevoRol', async () => {
    await authService.actualizarRolUsuario(4, 'tecnico');
    expect(apiMock.put).toHaveBeenCalledWith('/auth/usuarios/4/rol', { nuevoRol: 'tecnico' });
  });
});
