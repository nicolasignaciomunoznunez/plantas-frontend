// Secciones del menú de la plataforma según el rol. Lo usan el menú lateral,
// la barra inferior en móvil y el encabezado (para mostrar el nombre de la página).
import {
  puedeGestionarPlantas,
  puedeAdministrar,
  puedeVerCotizaciones,
} from '../../utils/roles';

const icono = (d) => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    {d.map((path) => <path key={path} d={path} />)}
  </svg>
);

export const ICONOS_NAV = {
  resumen: icono(['M3 12l9-8 9 8', 'M5 10v10h14V10']),
  incidencias: icono(['M12 4l9 16H3z', 'M12 10v4', 'M12 17v.5']),
  mantenimientos: icono(['M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z']),
  plantas: icono(['M4 20V9l8-5 8 5v11', 'M9 20v-6h6v6']),
  reportes: icono(['M6 3h9l4 4v14H6z', 'M9 13h6', 'M9 17h6']),
  cotizaciones: icono(['M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z', 'M10 8h4', 'M10 12h4']),
  administracion: icono(['M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M3 20c0-3 3-5 6-5s6 2 6 5', 'M16 5a3 3 0 0 1 0 6', 'M21 20c0-2-1-4-3-5']),
  perfil: icono(['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c0-4 4-6 8-6s8 2 8 6']),
  mas: icono(['M4 6h16', 'M4 12h16', 'M4 18h16']),
  nuevo: icono(['M12 5v14', 'M5 12h14']),
};

/** Secciones visibles para el usuario: [{ titulo, items: [{ nombre, corto, href, icono }] }] */
export function obtenerSecciones(user) {
  const gestionaPlantas = puedeGestionarPlantas(user);
  const operacion = [
    { nombre: 'Resumen', href: '/dashboard', icono: ICONOS_NAV.resumen, visible: !!user && user.rol !== 'cliente' },
    { nombre: 'Incidencias', href: '/incidencias', icono: ICONOS_NAV.incidencias, visible: true },
    { nombre: 'Mantenimientos', corto: 'Mantención', href: '/mantenimientos', icono: ICONOS_NAV.mantenimientos, visible: gestionaPlantas },
    { nombre: 'Infraestructura', href: '/plantas', icono: ICONOS_NAV.plantas, visible: gestionaPlantas },
    { nombre: 'Reportes', href: '/reportes', icono: ICONOS_NAV.reportes, visible: gestionaPlantas },
  ];
  const gestion = [
    { nombre: 'Cotizaciones', href: '/cotizaciones', icono: ICONOS_NAV.cotizaciones, visible: puedeVerCotizaciones(user) },
    { nombre: 'Administración', href: '/administracion', icono: ICONOS_NAV.administracion, visible: puedeAdministrar(user) },
  ];
  return [
    { titulo: 'Operación', items: operacion.filter((i) => i.visible) },
    { titulo: 'Gestión', items: gestion.filter((i) => i.visible) },
  ].filter((s) => s.items.length > 0);
}

const OTRAS_PAGINAS = [
  { href: '/perfil', nombre: 'Mi perfil', seccion: 'Cuenta' },
];

/** Sección y nombre de la página actual, para el encabezado. */
export function paginaActual(pathname, user) {
  for (const seccion of obtenerSecciones(user)) {
    const item = seccion.items.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));
    if (item) return { seccion: seccion.titulo, nombre: item.nombre };
  }
  const otra = OTRAS_PAGINAS.find((p) => pathname.startsWith(p.href));
  return otra ? { seccion: otra.seccion, nombre: otra.nombre } : { seccion: null, nombre: '' };
}
