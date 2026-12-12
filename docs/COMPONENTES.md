# Componentes base y guía móvil

Clases definidas en `frontend/src/index.css` (capa `components` de Tailwind). Úsalas en pantallas nuevas para que la web y la futura app móvil compartan el mismo aspecto. Los colores vienen de `frontend/tailwind.config.js` (ver sección 11 de `CONTEXTO.md`).

| Clase | Para qué | Ejemplo |
| --- | --- | --- |
| `btn-primary` | Acción principal de la pantalla (una por vista) | `<button className="btn-primary">Guardar</button>` |
| `btn-secondary` | Acciones secundarias (Refrescar, Exportar, Cancelar) | `<button className="btn-secondary">Cancelar</button>` |
| `btn-danger` | Acciones destructivas (Eliminar) | `<button className="btn-danger">Eliminar</button>` |
| `card` | Contenedor blanco con borde y sombra suave | `<div className="card p-4 sm:p-6">…</div>` |
| `stat-card` | Tarjeta de métrica, ya con padding móvil/escritorio | `<div className="stat-card">…</div>` |
| `page-header` | Encabezado de página sin tarjeta: título arriba, acciones abajo en móvil y a la derecha en escritorio. Úsalo a través de `EncabezadoPagina` | `<EncabezadoPagina titulo="Incidencias" acciones={…} />` |
| `input` | Campos de texto y selects | `<input className="input" />` |
| `badge` | Etiquetas de estado; combínala con colores (`bg-success-50 text-success-700`) | `<span className="badge bg-warning-50 text-warning-700">Pendiente</span>` |
| `modal-backdrop` + `modal-panel` | Modales: pantalla completa en móvil, ventana centrada desde `sm`. No las uses directo: usa el componente `Modal` | ver `components/ui/Modal.jsx` |

Todos los botones `btn-*` miden al menos 44 px de alto.

## Estilo del panel (rediseño 2026-12)

- **Menú lateral oscuro** (`secondary-900`) y encabezado blanco delgado con la ruta ("Operación / Incidencias"). La marca aparece una sola vez, en el menú.
- **Títulos sin tarjeta**: `EncabezadoPagina` directo sobre el fondo `secondary-50`. Sin degradados en el texto.
- **Métricas iguales en todas las pantallas** (`TarjetaEstadistica`). El color va en el número solo si hay algo que atender.
- **Listas en tabla en escritorio** y filas apiladas en móvil (ver `TablaIncidencias`). Pestañas por estado con su conteo.
- **Sin emojis como iconos** y sin `hover:scale-*` ni animaciones de entrada: solo transiciones de color.
- Los estados se distinguen también por forma o texto, no solo por color (ver `EstadoPlantas` y `MarcaEstado`).
- **Una tarjeta por lista**: filtros arriba (pestañas, buscador, selects y conteo), tabla abajo. Sin tarjetas grandes por registro.
- **El detalle de una planta va en pestañas** (Resumen, Incidencias, Mantenimientos, Lecturas) con una sola acción principal.
- **Sin datos no es cero**: si no hay lecturas se muestra "Sin lecturas" o "—", nunca 0.
- **Pantallas de acceso** con `LayoutAuth`: panel oscuro de marca a la izquierda (arriba en móvil) y formulario alineado a la izquierda. El año del pie se calcula.

## Modales (rediseño 2026-12)

- **Siempre con `Modal`** (`components/ui/Modal.jsx`): encabezado con título, subtítulo opcional y X; cuerpo con scroll; barra de acciones fija abajo (`PieModal`). El botón de guardar queda siempre a la vista, también con el teclado abierto en móvil.
- **El botón de enviar va en el pie**, fuera del `<form>`: dale un `id` al formulario y usa `<button type="submit" form="id-del-form">`.
- **El botón dice la acción** ("Reportar incidencia", "Marcar como resuelta"), no "Aceptar" ni "Guardar". A la izquierda del pie puede ir una nota corta (`nota`).
- **Orden del formulario**: primero dónde y qué, después el detalle y al final lo opcional (fotos, materiales). Lo opcional se marca con "(opcional)"; lo obligatorio no lleva asterisco.
- **Sin repetir información**: nada de chips al lado de un select que muestren lo mismo, ni tarjetas con el usuario actual o IDs internos.
- **El estado solo se edita al editar**: un registro nuevo siempre parte Pendiente.
- **Completar un trabajo** usa `ancho="xl"` y `sinRelleno`: a la izquierda lo reportado (solo lectura), a la derecha lo que se completa. En móvil se apilan.
- **Opciones cortas (2 a 4)** con `OpcionesSegmentadas`; listas largas con `<select>`.
- **Confirmaciones** con `useConfirmacion` + `DialogoConfirmacion`, nunca `window.confirm`. Para borrar, `peligro: true` y un botón que nombre lo que se borra ("Eliminar reporte"). El foco parte en Cancelar.
- Si un modal vive dentro de un contenedor `space-y-*`, `modal-backdrop` ya anula el margen que eso le agrega.

## Reglas para móvil

- **Diseña primero para 360 a 430 px** y amplía con `sm:` (640 px) y `lg:` (1024 px). El menú lateral se vuelve cajón bajo `lg`.
- **Métricas en 2 columnas** en móvil (`grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6`). No uses una columna para tarjetas pequeñas.
- **El Layout ya pone el padding** (`px-3 py-4 sm:p-6 lg:px-8`, con espacio abajo para la barra inferior en móvil) y un ancho máximo (`max-w-7xl`). Las páginas de la plataforma no deben agregar `min-h-screen`, fondo ni padding propio.
- **Encabezados con acciones**: `flex flex-col sm:flex-row` y botones `w-full sm:w-auto`, para que nada se salga por la derecha.
- **Zonas táctiles de 44 px**: en pantallas táctiles `index.css` ya fuerza 44 px en campos y 40 px en botones de solo icono. Los botones de texto pequeños usan `py-2.5 sm:py-1.5`.
- **Campos a 16 px en móvil** (lo aplica `index.css`), para que iOS no haga zoom.
- **Contraste**: para texto usa `text-secondary-500` o más oscuro sobre fondo blanco; para texto ámbar usa `text-warning-700`. `text-secondary-400` queda solo para iconos decorativos.
- **Áreas seguras**: `viewport-fit=cover` está activo. Usa `env(safe-area-inset-bottom)` en barras o paneles pegados abajo (los modales ya lo hacen).
- **No armes clases con variables** (`bg-${color}-500`): Tailwind no las genera. Usa un objeto con nombres completos.

## Pensando en la app móvil

Estas clases y tokens se pueden reutilizar tal cual si la app se hace con Capacitor (misma web empaquetada). Si se hace con React Native, los valores de `tailwind.config.js` (colores, radios, sombras y tipografía) son la referencia del tema, por ejemplo con NativeWind.

## Componentes y hooks compartidos

| Pieza | Dónde | Uso |
| --- | --- | --- |
| `SubidaFotos` | `components/trabajos/` | Fotos antes/después. Props: `etiqueta` ('trabajo', 'mantenimiento') y `devolverArchivos` (File o objetos con vista previa) |
| `FormularioMateriales` | `components/trabajos/` | Materiales con total. `campoNombre`: 'nombre' (incidencias) o 'material_nombre' (mantenimientos) |
| `Modal`, `PieModal` | `components/ui/` | Armazón de todos los modales. Props de `Modal`: `abierto`, `onCerrar`, `titulo`, `subtitulo`, `antetitulo` (por ejemplo "#128 · Planta Norte"), `ancho` ('sm' a 'xl'), `pie`, `sinRelleno`. `PieModal`: `nota`, `onCancelar`, `deshabilitado` y el botón principal como hijo |
| `Campo` | `components/ui/` | Etiqueta, control, ayuda y error de un campo. `id` debe coincidir con el del control; `opcional` agrega "(opcional)" |
| `OpcionesSegmentadas` | `components/ui/` | 2 a 4 opciones como botones unidos (radios por dentro). `onChange` recibe el mismo evento que un `<select>` |
| `useConfirmacion`, `DialogoConfirmacion` | `hooks/`, `components/ui/` | Reemplazo de `window.confirm`: `if (!(await confirmar({ titulo, mensaje, accion, peligro }))) return;` y `<DialogoConfirmacion {...dialogo} />` |
| `ErrorCampo`, `Spinner` | `components/ui/` | Mensaje de error bajo un campo e indicador de carga |
| `Alerta` | `components/ui/` | Aviso de error o éxito (`tipo`: 'error' o 'exito'). El botón Cerrar aparece solo si pasas `onCerrar` |
| `PestanasFiltro` | `components/ui/` | Pestañas de una lista (`pestanas`: `{ valor, etiqueta, conteo? }`), con `aria-pressed` |
| `Buscador` | `components/ui/` | Campo de búsqueda con icono. Props: `valor`, `onCambiar`, `placeholder`, `etiqueta` |
| `EstadoVacio` | `components/ui/` | Mensaje dentro de una tarjeta cuando no hay nada. Las acciones van como hijos |
| `MarcaEstado` | `components/ui/` | Marca de estado con forma y color (`tono`: success, warning, error, neutral) |
| `EsqueletoLista` | `components/ui/` | Carga inicial de una pantalla de lista. Prop `etiqueta` para lectores de pantalla |
| `TablaMantenimientos` | `components/mantenimiento/` | Tabla de mantenimientos con plazo ("Atrasado 5 días") y acciones según estado. La usan Mantenimientos y el detalle de planta (`mostrarPlanta={false}`) |
| `TablaReportes` | `components/reportes/` | Reportes con título real, planta, tipo, fecha y descarga PDF |
| `.btn-sm` | `index.css` | Botón compacto de fila (40 px en móvil, 32 px en escritorio) |
| `TarjetaEstadistica` | `components/ui/` | Métrica uniforme: etiqueta, número y nota, sin icono. `colorValor` solo cuando hay algo que atender (`text-error-700`, `text-warning-700`). Con `onClick` es un botón (por ejemplo para filtrar) |
| `EncabezadoPagina` | `components/ui/` | Título, línea de contexto y acciones de cada página. La acción principal va última |
| `navegacion.jsx` | `components/layout/` | Secciones del menú por rol ("Operación" y "Gestión"). Lo usan el menú lateral, la barra inferior y la ruta del encabezado |
| `BarraInferior` | `components/layout/` | Navegación en móvil (bajo 1024 px): tres secciones, botón + para reportar incidencia y "Más" |
| `LayoutAuth`, `TarjetaAuth`, `CampoAuth`, `BotonEnviarAuth` | `components/auth/` | Pantallas de acceso: panel de marca, tarjeta con error y pie, campos (contraseña con Mostrar/Ocultar) y botón con carga |
| `useDialogo(activo, onCerrar)` | `hooks/` | Modales accesibles: rol de diálogo, foco atrapado, Escape y foco devuelto al cerrar. Con diálogos uno sobre otro solo responde el de arriba. Ya lo usa `Modal`; úsalo directo solo en paneles propios |
| `usePlantasPermitidas` | `hooks/` | Plantas elegibles según el rol del usuario |
| `useFormularioIncidencia`, `useFormularioMantenimiento` | `hooks/` | Estado, validación y guardado de los formularios, sin DOM |
| `useGestionIncidencias` | `hooks/` | Carga, filtros, estadísticas y modal de la pantalla de incidencias |
| `usePerfil` | `hooks/` | Ver, editar perfil y cambiar contraseña |
| `useRegistro` | `hooks/` | Registro en dos pasos (crear cuenta y verificar código) |
| `useGestionMantenimientos` | `hooks/` | Carga, métricas, filtros y modal de la pantalla de mantenimientos |
| `useAsignacionPlantas` | `hooks/` | Cargar y asignar plantas a técnicos y clientes; recibe `avisar(mensaje)` para mostrar resultados |

Accesibilidad: botones de solo icono con `aria-label`, campos con `<label htmlFor>` o `aria-label`, y modales con `useDialogo`. La prueba `src/a11y/accesibilidad.test.jsx` (axe) lo revisa en las pantallas principales.

Antes de crear un formulario nuevo, pon sus validaciones en `domain/` (JS puro, con pruebas) y su estado en un hook: así la app móvil solo tiene que dibujar la vista.
