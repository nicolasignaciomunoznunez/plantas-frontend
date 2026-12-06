import { vi } from 'vitest';

// api falso: cada método devuelve { data } con lo que se configure en respuesta
export const respuesta = { data: { success: true } };

export const apiMock = {
  get: vi.fn(async () => ({ data: respuesta.data })),
  post: vi.fn(async () => ({ data: respuesta.data })),
  put: vi.fn(async () => ({ data: respuesta.data })),
  patch: vi.fn(async () => ({ data: respuesta.data })),
  delete: vi.fn(async () => ({ data: respuesta.data })),
};

export const resetApiMock = () => {
  respuesta.data = { success: true };
  Object.values(apiMock).forEach((fn) => fn.mockClear());
};
