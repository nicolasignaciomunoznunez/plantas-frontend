import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { clsx } from 'clsx';
import { useDialogo } from '../../hooks/useDialogo';
import { obtenerNombreRol } from '../../utils/roles';
import { obtenerSecciones } from './navegacion';

const ANCHO_MOVIL = 1024;

const iniciales = (user) => {
  const base = user?.nombre || user?.email || 'U';
  return base.split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
};

// Menú lateral oscuro: secciones "Operación" y "Gestión", usuario abajo.
// En escritorio se puede colapsar a solo iconos; bajo 1024 px es un cajón que se abre
// desde el encabezado o desde "Más" en la barra inferior.
export default function Sidebar({ isCollapsed, onToggleCollapse }) {
  const { user } = useAuthStore();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const revisar = () => setIsMobile(window.innerWidth < ANCHO_MOVIL);
    revisar();
    window.addEventListener('resize', revisar);
    return () => window.removeEventListener('resize', revisar);
  }, []);

  const secciones = useMemo(() => obtenerSecciones(user), [user]);

  const cerrarMovil = useCallback(() => setIsMobileOpen(false), []);
  const abrirMovil = useCallback(() => setIsMobileOpen(true), []);
  const alNavegar = useCallback(() => {
    if (isMobile) setIsMobileOpen(false);
  }, [isMobile]);

  // El encabezado y la barra inferior abren el cajón en móvil
  useEffect(() => {
    window.openSidebarMobile = abrirMovil;
    return () => {
      delete window.openSidebarMobile;
    };
  }, [abrirMovil]);

  // En móvil el menú abierto se comporta como diálogo (foco atrapado, Escape cierra)
  // y cerrado queda inerte para que Tab no recorra enlaces fuera de pantalla.
  const menuMovilAbierto = isMobile && isMobileOpen;
  const dialogo = useDialogo(menuMovilAbierto, cerrarMovil);
  const propsMenu = menuMovilAbierto
    ? { ...dialogo.props, 'aria-labelledby': undefined, 'aria-label': 'Menú de navegación' }
    : { ref: dialogo.ref };

  // En móvil siempre se muestra expandido
  const compacto = isCollapsed && !isMobile;

  return (
    <>
      {menuMovilAbierto && (
        <div className="lg:hidden fixed inset-0 bg-secondary-950/60 z-40" onClick={cerrarMovil} />
      )}

      <div
        {...propsMenu}
        inert={isMobile && !isMobileOpen ? true : undefined}
        className={clsx(
          'bg-secondary-900 text-secondary-300 flex flex-col flex-shrink-0',
          'fixed inset-y-0 left-0 z-50 h-[100dvh] lg:sticky lg:top-0 lg:h-screen',
          'transition-[transform,width] duration-200 ease-out',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          compacto ? 'lg:w-[72px]' : 'w-72 lg:w-60'
        )}
      >
        {/* Marca y controles */}
        <div className={clsx('flex items-center h-16 flex-shrink-0 gap-2', compacto ? 'justify-center px-2' : 'px-4')}>
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center flex-shrink-0">
            <svg aria-hidden="true" className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" />
            </svg>
          </div>
          {!compacto && (
            <span className="font-heading font-bold text-[17px] text-white flex-1 truncate">InfraExpert</span>
          )}
          {isMobileOpen && (
            <button
              onClick={cerrarMovil}
              className="lg:hidden p-2 rounded-lg text-secondary-300 hover:text-white hover:bg-secondary-800"
              aria-label="Cerrar menú"
            >
              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3 pb-4">
          {secciones.length === 0 && (
            <p className="px-3 py-6 text-sm text-secondary-400">No tienes secciones disponibles</p>
          )}
          {secciones.map((seccion) => (
            <div key={seccion.titulo} className="mt-4 first:mt-1">
              {compacto ? (
                <div className="mx-3 mb-2 border-t border-secondary-800" aria-hidden="true" />
              ) : (
                <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-secondary-400">
                  {seccion.titulo}
                </p>
              )}
              <ul className="space-y-0.5">
                {seccion.items.map((item) => (
                  <li key={item.href}>
                    <NavLink
                      to={item.href}
                      onClick={alNavegar}
                      aria-label={compacto ? item.nombre : undefined}
                      className={({ isActive }) =>
                        clsx(
                          'group relative flex items-center gap-3 rounded-lg text-sm font-medium transition-colors',
                          compacto ? 'justify-center p-3' : 'px-3 py-2.5',
                          isActive
                            ? 'bg-secondary-800 text-white [&_svg]:text-primary-400'
                            : 'text-secondary-300 hover:bg-secondary-800/60 hover:text-white'
                        )
                      }
                    >
                      {item.icono}
                      {!compacto && <span className="truncate">{item.nombre}</span>}
                      {compacto && (
                        <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-secondary-800 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-large transition-opacity group-hover:opacity-100 z-50">
                          {item.nombre}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Usuario y botón para colapsar */}
        <div className={clsx('border-t border-secondary-800 flex-shrink-0 p-3 flex items-center gap-3', compacto && 'flex-col')}>
          <NavLink
            to="/perfil"
            onClick={alNavegar}
            aria-label={compacto ? 'Mi perfil' : undefined}
            className="flex items-center gap-3 min-w-0 flex-1 rounded-lg p-1 hover:bg-secondary-800/60"
          >
            <span className="w-8 h-8 rounded-full bg-secondary-700 text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
              {iniciales(user)}
            </span>
            {!compacto && (
              <span className="min-w-0 text-[13px] leading-tight">
                <span className="block truncate font-semibold text-white">{user?.nombre || 'Usuario'}</span>
                <span className="block truncate text-secondary-400">{obtenerNombreRol(user?.rol)}</span>
              </span>
            )}
          </NavLink>
          <button
            onClick={() => onToggleCollapse(!isCollapsed)}
            className="hidden lg:flex p-2 rounded-lg text-secondary-400 hover:text-white hover:bg-secondary-800"
            aria-label={isCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <svg aria-hidden="true" className={clsx('w-4 h-4 transition-transform', isCollapsed && 'rotate-180')} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
