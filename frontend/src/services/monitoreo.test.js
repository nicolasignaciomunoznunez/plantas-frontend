import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./sentry', () => ({
  init: vi.fn(),
  captureException: vi.fn(),
  setUser: vi.fn(),
}));

const Sentry = await import('./sentry');
const { iniciarMonitoreo, reportarError, identificarUsuario, _reiniciarMonitoreo } = await import('./monitoreo');

beforeEach(() => {
  vi.clearAllMocks();
  _reiniciarMonitoreo();
});

describe('monitoreo de errores', () => {
  it('sin VITE_SENTRY_DSN no inicia Sentry y reportar no hace nada', async () => {
    expect(await iniciarMonitoreo({ MODE: 'production' })).toBe(false);
    reportarError(new Error('x'));
    identificarUsuario({ id: 1, rol: 'admin' });
    expect(Sentry.init).not.toHaveBeenCalled();
    expect(Sentry.captureException).not.toHaveBeenCalled();
    expect(Sentry.setUser).not.toHaveBeenCalled();
  });

  it('con DSN inicia Sentry sin datos personales y con el entorno', async () => {
    const activo = await iniciarMonitoreo({
      VITE_SENTRY_DSN: 'https://clave@o1.ingest.sentry.io/1',
      VITE_SENTRY_ENVIRONMENT: 'staging',
      MODE: 'production',
    });
    expect(activo).toBe(true);
    expect(Sentry.init).toHaveBeenCalledWith(expect.objectContaining({
      dsn: 'https://clave@o1.ingest.sentry.io/1',
      environment: 'staging',
      sendDefaultPii: false,
      tracesSampleRate: 0,
    }));
  });

  it('reporta errores con el componentStack de React', async () => {
    await iniciarMonitoreo({ VITE_SENTRY_DSN: 'https://k@o1.ingest.sentry.io/1', MODE: 'production' });
    const error = new Error('boom');
    reportarError(error, { componentStack: '\n    at Explota', pantalla: 'Incidencias' });
    expect(Sentry.captureException).toHaveBeenCalledWith(error, {
      contexts: { react: { componentStack: '\n    at Explota' } },
      extra: { pantalla: 'Incidencias' },
    });
  });

  it('identifica al usuario solo con id y rol', async () => {
    await iniciarMonitoreo({ VITE_SENTRY_DSN: 'https://k@o1.ingest.sentry.io/1', MODE: 'production' });
    identificarUsuario({ id: 7, rol: 'tecnico', nombre: 'Ana', email: 'ana@infra.cl' });
    expect(Sentry.setUser).toHaveBeenCalledWith({ id: '7', rol: 'tecnico' });
    identificarUsuario(null);
    expect(Sentry.setUser).toHaveBeenLastCalledWith(null);
  });
});
