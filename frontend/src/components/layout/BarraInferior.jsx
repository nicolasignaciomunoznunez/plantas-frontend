import { NavLink, Link } from 'react-router-dom';
import { useMemo } from 'react';
import { clsx } from 'clsx';
import { useAuthStore } from '../../stores/authStore';
import { obtenerSecciones, ICONOS_NAV } from './navegacion';

// Navegación principal en móvil (bajo 1024 px): tres secciones, un botón central
// para reportar una incidencia y "Más", que abre el menú lateral completo.
export default function BarraInferior() {
  const { user } = useAuthStore();

  const items = useMemo(() => {
    const principales = obtenerSecciones(user).flatMap((s) => s.items).slice(0, 3);
    return [
      principales[0],
      principales[1],
      { tipo: 'nuevo' },
      principales[2],
      { tipo: 'mas' },
    ].filter(Boolean);
  }, [user]);

  const columnas = { 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5' }[items.length];
  const claseItem = 'flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-[11px] font-medium';

  return (
    <nav
      aria-label="Navegación rápida"
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-secondary-200 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className={clsx('grid', columnas)}>
        {items.map((item) => {
          if (item.tipo === 'nuevo') {
            return (
              <li key="nuevo" className="flex items-center justify-center">
                <Link
                  to="/incidencias"
                  state={{ nuevaIncidencia: true }}
                  aria-label="Reportar incidencia"
                  className="w-12 h-12 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm active:bg-primary-700"
                >
                  {ICONOS_NAV.nuevo}
                </Link>
              </li>
            );
          }
          if (item.tipo === 'mas') {
            return (
              <li key="mas">
                <button
                  type="button"
                  onClick={() => window.openSidebarMobile?.()}
                  className={clsx(claseItem, 'w-full text-secondary-600')}
                >
                  {ICONOS_NAV.mas}
                  <span>Más</span>
                </button>
              </li>
            );
          }
          return (
            <li key={item.href}>
              <NavLink
                to={item.href}
                className={({ isActive }) =>
                  clsx(claseItem, isActive ? 'text-primary-700 font-semibold' : 'text-secondary-600')
                }
              >
                {item.icono}
                <span className="truncate max-w-full px-1">{item.corto || item.nombre}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
