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

## Checklist antes de desplegar

- [ ] `npm run build` sin errores
- [ ] `VITE_API_URL` apunta a la API de producción
- [ ] El backend permite CORS y cookies desde el dominio del frontend
- [ ] Probar login, cierre de sesión y sesión vencida con un usuario de prueba
