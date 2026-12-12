import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { authService } from '../../services/authService';
import { Link, useLocation } from 'react-router-dom';
import { paginaActual } from './navegacion';
import { clsx } from 'clsx';

export default function Header({ className = '' }) {
  const { user, logout } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      logout();
      window.location.href = '#/login';
    }
  };

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getUserInitials = () => {
    if (user?.nombre) {
      return user.nombre.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getUserDisplayName = () => {
    if (user?.nombre) return user.nombre;
    if (user?.email) return user.email.split('@')[0];
    return 'Usuario';
  };

  const { pathname } = useLocation();
  const pagina = paginaActual(pathname, user);

  return (
    <header className={clsx(
      'bg-white border-b border-secondary-200 w-full sticky top-0 z-30',
      className
    )}>
      <div className="flex items-center justify-between h-14 lg:h-16 w-full gap-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 min-w-0">
          {/* Abre el menú lateral en móvil y tablet */}
          <button
            onClick={() => window.openSidebarMobile?.()}
            aria-label="Abrir menú"
            className="lg:hidden p-2 -ml-1 rounded-lg text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Ubicación actual: "Operación / Incidencias" */}
          <nav aria-label="Ubicación" className="min-w-0 text-sm">
            <ol className="flex items-center gap-1.5 min-w-0">
              {pagina.seccion && (
                <li className="hidden sm:flex items-center gap-1.5 text-secondary-500">
                  {pagina.seccion}
                  <span aria-hidden="true">/</span>
                </li>
              )}
              <li aria-current="page" className="truncate font-semibold text-secondary-900">{pagina.nombre}</li>
            </ol>
          </nav>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {/* User Dropdown - Optimizado */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-label="Menú de usuario"
              aria-expanded={isDropdownOpen}
              className="flex items-center gap-1.5 p-1.5 rounded-lg hover:bg-secondary-100 transition-colors min-w-0"
            >
              <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                {getUserInitials()}
              </span>
              {/* Flecha indicadora */}
              <svg 
                className={clsx(
                  "w-4 h-4 text-secondary-500 transition-transform duration-200 flex-shrink-0",
                  isDropdownOpen ? "rotate-180" : ""
                )} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-large border border-secondary-200 py-2 z-50">
                {/* Header del dropdown */}
                <div className="px-4 py-3 border-b border-secondary-100">
                  <p className="text-sm font-semibold text-secondary-800 truncate">
                    {getUserDisplayName()}
                  </p>
                  <p className="text-sm text-secondary-600 truncate mt-1">
                    {user?.email || 'No email'}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={clsx(
                      "px-2 py-1 text-xs font-medium rounded-full capitalize",
                      user?.rol === 'admin' 
                        ? "bg-primary-100 text-primary-700"
                        : user?.rol === 'tecnico'
                        ? "bg-warning-100 text-warning-700"
                        : "bg-success-100 text-success-700"
                    )}>
                      {user?.rol || 'Usuario'}
                    </span>
                  </div>
                </div>

                {/* Opciones del menú */}
                <div className="py-2">
                  <Link
                    to="/perfil"
                    className="flex items-center gap-3 px-4 py-2 text-sm text-secondary-700 hover:bg-primary-50 transition-colors duration-200"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    <svg className="w-4 h-4 text-secondary-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span>Mi Perfil</span>
                  </Link>

                </div>

                {/* Separador */}
                <div className="border-t border-secondary-100 my-2"></div>

                {/* Cerrar sesión */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-2 text-sm text-error-600 hover:bg-error-50 transition-colors duration-200"
                >
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}