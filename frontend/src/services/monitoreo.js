/**
 * Monitoreo de errores en producción con Sentry.
 *
 * Solo se activa si existe la variable de entorno VITE_SENTRY_DSN. Sin ella todo
 * esto es un no-op y el SDK ni siquiera se descarga (se importa bajo demanda).
 * Ver "Monitoreo de errores" en el README.
 *
 * Privacidad: no se envían datos personales (sendDefaultPii: false) y del usuario
 * solo se informa el id y el rol, nunca el nombre ni el email.
 */

const MAX_PENDIENTES = 20;

let sentry = null;
let pendientes = [];

const enviar = (error, contexto) => {
  const { componentStack, ...extra } = contexto;
  sentry.captureException(error, {
    ...(componentStack && { contexts: { react: { componentStack } } }),
    ...(Object.keys(extra).length > 0 && { extra }),
  });
};

/**
 * Inicia Sentry si hay DSN configurado. Devuelve true si quedó activo.
 * `env` se puede pasar en las pruebas; por defecto usa import.meta.env.
 */
export async function iniciarMonitoreo(env = import.meta.env) {
  const dsn = env.VITE_SENTRY_DSN;
  if (!dsn || sentry) return Boolean(sentry);

  try {
    const Sentry = await import('./sentry');
    Sentry.init({
      dsn,
      environment: env.VITE_SENTRY_ENVIRONMENT || env.MODE,
      release: env.VITE_APP_VERSION || undefined,
      sendDefaultPii: false,
      // Rendimiento desactivado por defecto: solo errores
      tracesSampleRate: Number(env.VITE_SENTRY_TRACES_SAMPLE_RATE) || 0,
    });
    sentry = Sentry;
  } catch {
    // Si el SDK no carga (bloqueador de anuncios, red), la app sigue funcionando
    pendientes = [];
    return false;
  }

  // Errores que ocurrieron mientras el SDK se descargaba
  const cola = pendientes;
  pendientes = [];
  cola.forEach(({ error, contexto }) => enviar(error, contexto));
  return true;
}

/**
 * Reporta un error capturado por la app (por ejemplo, desde el ErrorBoundary).
 * `contexto.componentStack` se adjunta como contexto de React; el resto como extra.
 */
export function reportarError(error, contexto = {}) {
  if (sentry) {
    enviar(error, contexto);
  } else if (import.meta.env.VITE_SENTRY_DSN && pendientes.length < MAX_PENDIENTES) {
    pendientes.push({ error, contexto });
  }
}

/** Asocia los errores al usuario con sesión (solo id y rol). null al cerrar sesión. */
export function identificarUsuario(user) {
  if (!sentry) return;
  sentry.setUser(user ? { id: String(user.id), rol: user.rol } : null);
}

/** Solo para pruebas: vuelve al estado inicial. */
export function _reiniciarMonitoreo() {
  sentry = null;
  pendientes = [];
}
