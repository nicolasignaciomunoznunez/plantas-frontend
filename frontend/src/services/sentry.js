// Solo lo que usa monitoreo.js. Al importar funciones sueltas (y no todo el paquete)
// el build descarta Replay, Feedback y demás integraciones que no se usan.
// Este módulo se carga bajo demanda únicamente si VITE_SENTRY_DSN está definido.
export { init, captureException, setUser } from '@sentry/react';
