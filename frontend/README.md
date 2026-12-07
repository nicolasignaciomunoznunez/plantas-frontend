# InfraExpert Frontend

Landing pública y plataforma de gestión (plantas, incidencias, mantenimientos, reportes y usuarios) de InfraExpert. Hecho con React 19, Vite, Zustand y Tailwind CSS.

Para la arquitectura, rutas, roles y estado del proyecto, ver [`CONTEXTO.md`](../CONTEXTO.md).

## Requisitos

- Node.js 20 o superior
- El backend corriendo en `http://localhost:8080` para desarrollo

## Desarrollo

```bash
npm ci
npm run dev       # http://localhost:5173 (las llamadas a /api van al backend local)
npm run lint
```

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `https://api.infraexpert.cl/api` |
| `VITE_SENTRY_DSN` | (Opcional) DSN de Sentry. Si falta, el monitoreo queda apagado | `https://abc123@o0.ingest.sentry.io/0` |
| `VITE_SENTRY_ENVIRONMENT` | (Opcional) Entorno que se ve en Sentry. Por defecto `production` o `development` | `staging` |
| `VITE_SENTRY_TRACES_SAMPLE_RATE` | (Opcional) Fracción de navegaciones con medición de rendimiento. Por defecto `0` (solo errores) | `0.1` |
| `VITE_APP_VERSION` | (Opcional) Versión que se informa a Sentry como release | `1.4.0` |

- `.env.development` usa `/api` (proxy de Vite).
- `.env` define la URL de producción. Ver `.env.example`.
- Las variables `VITE_*` quedan visibles en el navegador: no pongas secretos aquí.

## Build de producción

```bash
npm ci
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173 para probar
```

`dist/` es un sitio estático. Se puede servir desde cualquier hosting estático o Nginx. La app usa HashRouter (`/#/ruta`), así que no requiere reglas de reescritura en el servidor.

El build elimina `console.*` y `debugger` (ver `vite.config.js`). Las páginas de la plataforma se cargan bajo demanda; la landing y el login van en el bundle inicial.

## Monitoreo de errores (Sentry)

La app ya trae Sentry integrado, pero **apagado**: solo se activa si `VITE_SENTRY_DSN` tiene un valor al hacer el build. Sin esa variable no se descarga el SDK ni se envía nada.

Qué se reporta cuando está activo:
- Errores de render capturados por el `ErrorBoundary` (la pantalla "Algo salió mal"), con el árbol de componentes.
- Errores no capturados y promesas rechazadas sin manejar (los registra el SDK automáticamente).
- El usuario con sesión, **solo con su id y rol** (nunca nombre ni email). `sendDefaultPii` está desactivado.

Para activarlo:

1. Crear una cuenta en [sentry.io](https://sentry.io) (el plan gratuito alcanza para empezar) y un proyecto de tipo **React**.
2. Copiar el DSN del proyecto (Settings → Client Keys).
3. Agregarlo al `.env` de producción (o a las variables del hosting) y volver a hacer el build:
   ```bash
   VITE_SENTRY_DSN=https://<clave>@<org>.ingest.sentry.io/<id>
   VITE_SENTRY_ENVIRONMENT=production
   ```
4. Probar: abrir la app desplegada, forzar un error (por ejemplo, desde la consola: `setTimeout(() => { throw new Error('prueba Sentry') })`) y revisar que aparezca en Sentry.

El DSN no es un secreto (Sentry lo diseñó para ir en el navegador), pero conviene limitar en Sentry los dominios permitidos (Settings → Security → Allowed Domains). El SDK pesa unos 32 KB gzip y se carga en un archivo aparte, después de la página.

El código está en `src/services/monitoreo.js`.

## Accesibilidad

- Los modales usan `useDialogo` (`src/hooks/useDialogo.js`): rol de diálogo, foco atrapado con Tab, Escape para cerrar y foco devuelto al botón que lo abrió.
- Todo elemento interactivo muestra un anillo de foco al navegar con teclado (`:focus-visible` en `src/index.css`). En la plataforma, el primer Tab muestra "Saltar al contenido".
- `src/a11y/accesibilidad.test.jsx` audita con [axe-core](https://github.com/dequelabs/axe-core) las pantallas principales y los modales (reglas WCAG 2.1 A y AA). Si agregas una pantalla, agrégala a la lista `PANTALLAS`.
- Reglas al crear componentes: botones de solo icono con `aria-label`, cada campo con `<label htmlFor>` o `aria-label`, y nada clicable que no sea `<button>` o `<a>` (o que no tenga `role="button"`, `tabIndex={0}` y soporte de Enter/Espacio).

## Checklist antes de desplegar

- [ ] `npm run build` sin errores
- [ ] `VITE_API_URL` apunta a la API de producción
- [ ] El backend permite CORS y cookies desde el dominio del frontend
- [ ] Probar login, cierre de sesión y sesión vencida con un usuario de prueba
- [ ] (Opcional) `VITE_SENTRY_DSN` configurado y un error de prueba visible en Sentry
