# CONTEXTO DEL PROYECTO: InfraExpert Frontend

> Documento vivo con el contexto técnico del frontend. Última revisión: 2026-12-05.

## 1. Qué es

InfraExpert (https://infraexpert.cl) es una empresa chilena de mantención integral: plantas de agua, electricidad, climatización, gas y automatización. Este repositorio contiene **dos productos en una sola SPA**:

1. **Landing pública** (`/`): página comercial con servicios, proyectos, FAQ y contacto.
2. **Plataforma de gestión** (rutas protegidas): administra plantas, incidencias, mantenimientos, reportes y usuarios, con permisos por rol.

El backend es una API REST separada (no está en este repo), en Render (`https://plantas-backend-vkyt.onrender.com/api`); `api.infraexpert.cl` aún no apunta al backend.

## 2. Stack

| Área | Tecnología |
|---|---|
| UI | React 19, JSX (sin TypeScript) |
| Build | Vite 7 (`@vitejs/plugin-react`) |
| Estilos | Tailwind CSS 3, Headless UI, Heroicons |
| Estado | Zustand 5 (con `persist` para la sesión) |
| Routing | React Router 7 con **HashRouter** (URLs `/#/ruta`) |
| HTTP | Axios (`src/services/api.js`) |
| Formularios | react-hook-form |
| Gráficos | Recharts |
| Notificaciones | react-hot-toast |
| Fechas | date-fns |

## 3. Estructura

```
frontend/
├── index.html              # Metadatos SEO, Open Graph y datos estructurados (JSON-LD)
├── vite.config.js          # Proxy /api -> localhost:8080 en dev; elimina console.* en build
├── .env                    # VITE_API_URL de producción (versionado en git)
├── .env.development        # VITE_API_URL=/api (usa el proxy de Vite)
├── public/                 # robots.txt, sitemap.xml, imágenes, verificación Google
└── src/
    ├── main.jsx / App.jsx  # Entrada y definición de rutas
    ├── components/
    │   ├── ProtectedRoute.jsx
    │   ├── layout/         # Layout, Sidebar, Header de la plataforma
    │   ├── landing/        # Hero, Services, Projects, About, FAQ, Contact, Footer...
    │   ├── dashboard/      # Gráficos, resumen de actividad, badges
    │   ├── plantas/        # Lista, tarjeta y modal de planta
    │   ├── incidencias/    # Lista, tarjeta y modal de incidencia
    │   ├── mantenimiento/  # Listas, modal, checklist, métricas
    │   ├── reportes/       # Lista, tarjeta y modal de reporte
    │   └── administracion/ # Gestión de usuarios y asignación de plantas
    │   ├── trabajos/       # SubidaFotos y FormularioMateriales (compartidos por incidencias y mantenimientos)
    │   ├── auth/           # Diseño y campos de las pantallas de acceso (registro y verificación)
    │   ├── perfil/         # Piezas de la pantalla Mi Perfil
    │   └── ui/             # Piezas mínimas: ErrorCampo, Spinner, Alerta, TarjetaEstadistica
    ├── pages/              # Una página por ruta
    ├── domain/             # Reglas de negocio en JS puro (validaciones, formularios iniciales, catálogos)
    ├── hooks/              # Lógica de formularios y carga de datos sin UI (useFormularioIncidencia, ...)
    ├── services/           # Un servicio por recurso de la API (axios)
    ├── stores/             # Un store Zustand por dominio
    └── utils/              # roles.js (permisos), cache.js (caché de sesión en memoria)
```

Patrón general: **página → store (Zustand) → service (axios) → API**.

### Capas pensando en la app móvil

| Capa | Depende de | ¿Se reutiliza en la app móvil? |
|---|---|---|
| `domain/` | nada (JS puro) | Sí, tal cual (React Native o Capacitor) |
| `services/`, `stores/` | axios, Zustand | Sí; solo cambia dónde se guarda el token |
| `hooks/` | React + stores | Sí; no tocan el DOM (la vista decide confirmaciones y alertas) |
| `components/` | DOM + Tailwind | Solo con Capacitor; en React Native se reescribe la vista usando los mismos hooks |

Además, `utils/descargarArchivo.js` agrupa lo que solo funciona en el navegador (descargar CSV).

Regla: la validación y las reglas van en `domain/`, el estado y las llamadas en `hooks/`, y los componentes solo muestran. Ejemplo: `ModalIncidencia.jsx` usa `useFormularioIncidencia` (estado y guardado), `usePlantasPermitidas` (plantas por rol) y `domain/incidencias.js` (validaciones).

## 4. Rutas y permisos

| Ruta | Página | Roles |
|---|---|---|
| `/` | LandingPage | público |
| `/login`, `/register` | Login, Register | público (redirige a `/dashboard` si hay sesión) |
| `/dashboard` | Dashboard | cualquier usuario autenticado |
| `/plantas`, `/plantas/:id` | Plantas, PlantaDetalle | superadmin, admin, tecnico |
| `/incidencias` | Incidencias | superadmin, admin, tecnico, cliente |
| `/mantenimientos` | Mantenimiento | superadmin, admin, tecnico |
| `/reportes` | Reportes | superadmin, admin, tecnico |
| `/perfil` | Profile | todos los roles |
| `/administracion` | Administracion | superadmin, admin |

`VerifyEmail.jsx` existe pero **no está conectada a ninguna ruta**.

Roles (`src/utils/roles.js`):
- **superadmin**: acceso total; único que gestiona usuarios y ve todas las plantas.
- **admin**: administra y asigna técnicos; ve sus plantas asignadas.
- **tecnico**: gestiona plantas, incidencias y mantenimientos asignados.
- **cliente**: ve sus incidencias y su planta.

Los permisos del frontend son solo de interfaz; la seguridad real debe aplicarse en el backend.

## 5. Autenticación

- Login: `POST /auth/iniciar-sesion` devuelve `usuario` y `token`.
- El token se guarda en `localStorage` (clave `auth-storage`, vía Zustand `persist`) y se envía como `Authorization: Bearer`. Axios además usa `withCredentials: true` (cookies).
- Al iniciar, `App.jsx` restaura la sesión desde la caché/localStorage y, si no hay, llama a `GET /auth/verificar-autenticacion`.
- `utils/cache.js` guarda el usuario en memoria por 10 minutos.
- Ante un 401, `api.js` borra la sesión y redirige.

## 6. API consumida (resumen)

| Recurso | Endpoints principales |
|---|---|
| auth | iniciar-sesion, registrar, cerrar-sesion, verificar-autenticacion, verificar-email, perfil, cambiar-password, olvide-contraseña, restablecer-contraseña/:token, usuarios, usuarios/:id/rol |
| plantas | CRUD, completas, /:id/completa, cliente/:id, usuario/:id, asignar, /:id/asignar-tecnicos, /:id/asignar-clientes |
| incidencias | CRUD, estado, completar, fotos, materiales, estadisticas, resumen/dashboard, reporte-pdf |
| mantenimientos | CRUD, estado, iniciar, completar, checklist, fotos, materiales, resumen/dashboard, reporte-pdf |
| reportes | CRUD, planta/:id, descargar |
| datos-planta | crear, ultimos, planta/:id, rango de fechas |
| dashboard | metricas, completo |

## 7. Cómo correrlo

```bash
cd frontend
npm ci
npm run dev       # http://localhost:5173, proxy /api -> http://localhost:8080
npm run build     # genera dist/
npm run preview
npm run lint
npm test          # Vitest + Testing Library
```

Variables de entorno: `VITE_API_URL` (si falta, usa `https://plantas-backend-vkyt.onrender.com/api`).

## 8. Estado actual y deuda técnica (revisión 2026-12-05)

Resultados medidos:
- `npm run build`: **compila**, pero en un solo bundle de JS de **670 KB** (162 KB gzip), sin carga diferida por ruta.
- `npm run lint`: **60 problemas** (54 errores, 6 advertencias): 36 variables sin usar, 12 `no-undef`, 6 `exhaustive-deps`.
- `npm audit --omit=dev`: **18 vulnerabilidades** (1 crítica, 14 altas). Dependencias directas afectadas: axios, postcss, react-router-dom, react-use.
- No había tests (agregados después: ver sección 10).

Bugs detectados:
1. **Redirección rota con HashRouter**: `api.js` (401), `ProtectedRoute.jsx` y `Profile.jsx` usan `window.location.href = '/login'` o `'/dashboard'`, que no existen con HashRouter (deben ser `/#/...` o `navigate()`).
2. **`generarReportePDF` no está definida** en `ModalIncidencia.jsx:444`: falla al pedir el PDF al crear una incidencia.
3. **`useCallback` sin importar** en el hook `useLayout` de `Layout.jsx`.
4. ~~`render-for-bots.js` usa `require` en un paquete ESM~~ (archivo eliminado, ver SEO).

Riesgos para producción:
- **Sesión**: token en localStorage (expuesto a XSS) combinado con cookies; la sesión se restaura desde localStorage sin validar con el backend.
- **SEO** (resuelto 2026-12-05): se quitó el contenido oculto de `index.html` y `render-for-bots.js` (cloaking). Se mantiene HashRouter: la landing vive en `/`, que es lo único que necesita indexarse. `sitemap.xml` solo lista la raíz y usa el mismo dominio que el canonical (`https://www.infraexpert.cl/`).
- **Logs**: muchos `console.log` con datos de usuario (se eliminan en el build por `esbuild.drop`, pero siguen en desarrollo).
- **Mantenibilidad** (2026-12-05): se dividieron los 7 archivos más grandes en `domain/`, `hooks/` y componentes pequeños, con el mismo HTML renderizado: `ModalIncidencia` (37 → 15 KB), `ModalMantenimiento` (35 → 17 KB), `Profile` (31 → 2 KB), `Incidencias` (28 → 4 KB), `AsignacionPlantas` (28 → 2 KB), `Register` (24 → 1 KB) y `Mantenimiento` (24 → 4 KB). Los más grandes que quedan son `GraficosDashboard.jsx` y `PlantaDetalle.jsx` (20 KB). README es la plantilla de Vite.
- **Lint y dependencias** (2026-12-05): `npm run lint` sin errores ni advertencias; `npm audit` sin vulnerabilidades.
- ~~Sin ErrorBoundary~~ (resuelto): hay `ErrorBoundary` y, si se configura `VITE_SENTRY_DSN`, los errores se envían a Sentry (`services/monitoreo.js`, ver README).
- **Accesibilidad** (2026-12-05): modales con foco atrapado, Escape y foco devuelto (`useDialogo`); etiquetas y `aria-label` en campos y botones de icono; foco visible con teclado; enlace "Saltar al contenido". Auditoría axe (WCAG 2.1 AA) en las pruebas. Pendiente: orden de encabezados (h2/h3) en tarjetas de listas.

## 9. Plan para producción

1. **Documentar** (este archivo).
2. **Seguridad y sesión**: arreglar redirecciones y bugs de `no-undef`, unificar la autenticación, validar sesión con el backend, actualizar dependencias vulnerables.
3. **Build de producción**: carga diferida por ruta, ErrorBoundary, limpieza de lint, revisar SEO (BrowserRouter o prerender de la landing, quitar cloaking), README real.
4. **Calidad**: tests básicos (login, permisos) y dividir componentes grandes.

## 10. Pruebas

`npm test` corre Vitest con jsdom. Los archivos `*.test.js(x)` viven junto al código que prueban; `src/test/` tiene el setup y un mock de `api`.

| Área | Archivos | Qué cubre |
|---|---|---|
| Utilidades | `utils/roles.test.js`, `utils/cache.test.js` | Permisos por rol, TTL de la caché de sesión |
| Servicios | `services/api.test.js`, `services/authService.test.js`, `services/services.test.js` | Token Bearer, manejo de 401, endpoints y validaciones de cada servicio |
| Stores | `stores/stores.test.js`, `stores/authStore.test.js`, `stores/contrato.test.js` | Estado tras cada acción, errores, cachés; el test de contrato falla si un store llama un método que no existe en su servicio |
| Dominio | `domain/domain.test.js` | Validaciones de incidencias, mantenimientos (incluida la fecha local) y contraseña/registro; filtros, estadísticas y CSV de incidencias; métricas y filtros de mantenimientos; reglas de asignación de plantas |
| Componentes | `ProtectedRoute`, `ErrorBoundary`, `Sidebar`, `Login`, `ModalIncidencia`, `ModalMantenimiento`, `SubidaFotos` | Permisos por rol, menú por rol, login, validaciones y envío de los formularios grandes, reporte a Sentry, subida de fotos con teclado |
| Accesibilidad | `a11y/accesibilidad.test.jsx`, `hooks/useDialogo.test.jsx` | axe (WCAG 2.1 AA) sobre 13 pantallas y modales con datos de prueba; foco atrapado, Escape y foco devuelto en modales |
| Monitoreo | `services/monitoreo.test.js` | Sentry apagado sin DSN; con DSN se inicia sin datos personales y reporta errores |

GitHub Actions (`.github/workflows/ci.yml`) corre `npm test` y `npm run build` en cada PR.

## 11. Tema visual

Landing y plataforma comparten una sola paleta, definida en `frontend/tailwind.config.js`:

- `primary` (azul de la marca): botones principales, enlaces, navegación activa.
- `secondary` (grises azulados): texto, bordes y fondos.
- `success`, `warning`, `error`: estados (escalas completas de verde, ámbar y rojo).
- `purple`, `orange` y `cyan` solo se usan para distinguir categorías (roles, tipos de reporte), no para controles.

No uses `gray`, `blue`, `green`, `red` ni `yellow` de Tailwind directamente: usa los tokens de arriba.
Tipografía: Inter para texto y Poppins para títulos (h1 a h4 la usan automáticamente), cargadas en `index.html`.
`frontend/src/index.css` define clases base para pantallas nuevas (`btn-*`, `card`, `stat-card`, `page-header`, `input`, `badge`, `modal-*`). Guía de uso y reglas para móvil: `docs/COMPONENTES.md`.
