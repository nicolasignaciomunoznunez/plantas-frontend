import { describe, it, expect, vi, afterEach } from 'vitest';
import { getAuthCache, updateAuthCache, clearAuthCache } from './cache';

afterEach(() => { vi.useRealTimers(); clearAuthCache(); });

describe('cache de sesión', () => {
  it('devuelve el usuario dentro de los 10 minutos', () => {
    updateAuthCache({ id: 1 });
    expect(getAuthCache()).toEqual({ id: 1 });
  });

  it('expira después de 10 minutos', () => {
    vi.useFakeTimers();
    updateAuthCache({ id: 1 });
    vi.advanceTimersByTime(10 * 60 * 1000 + 1);
    expect(getAuthCache()).toBeNull();
  });

  it('clearAuthCache la vacía', () => {
    updateAuthCache({ id: 1 });
    clearAuthCache();
    expect(getAuthCache()).toBeNull();
  });
});
