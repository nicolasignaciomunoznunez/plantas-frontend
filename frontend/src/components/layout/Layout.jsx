import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useState, useMemo, Suspense } from 'react';
import { clsx } from 'clsx';

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // ✅ Configuración responsive centralizada MEJORADA
  const layoutConfig = useMemo(() => ({
    sidebar: {
      collapsed: {
        width: 'w-20', // 80px
        margin: 'lg:ml-20'
      },
      expanded: {
        width: 'w-64', // 256px  
        margin: 'lg:ml-64'
      }
    },
    header: {
      height: 'h-16',
      zIndex: 'z-40'
    },
    main: {
      padding: 'px-3 py-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]',
      maxWidth: 'max-w-full'
    },
    transitions: {
      duration: 'duration-300',
      timing: 'ease-in-out'
    }
  }), []);

  // ✅ Clases dinámicas optimizadas CON CLSX
  const mainContentClasses = useMemo(() => 
    clsx(
      'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
      sidebarCollapsed ? layoutConfig.sidebar.collapsed.margin : layoutConfig.sidebar.expanded.margin
    ),
    [sidebarCollapsed, layoutConfig]
  );

  const sidebarClasses = useMemo(() =>
    clsx(
      'fixed lg:relative z-50 transition-all duration-300 ease-in-out',
      sidebarCollapsed ? layoutConfig.sidebar.collapsed.width : layoutConfig.sidebar.expanded.width
    ),
    [sidebarCollapsed, layoutConfig]
  );

  const headerClasses = useMemo(() =>
    clsx(
      'sticky top-0 z-40 h-16 bg-white/80 backdrop-blur-sm border-b border-secondary-100',
      'transition-all duration-300'
    ),
    []
  );

  // ✅ Handlers optimizados
  const handleToggleSidebar = () => {
    setSidebarCollapsed(prev => !prev);
  };

  const handleCloseSidebarMobile = () => {
    setSidebarCollapsed(true);
  };

  return (
    <div className="flex h-screen bg-gradient-light">
      {/* Enlace para saltar el menú con teclado: solo se ve al recibir foco */}
      <a
        href="#contenido"
        onClick={(e) => {
          // HashRouter usa el hash para las rutas: mover el foco sin cambiar la URL
          e.preventDefault();
          document.getElementById('contenido')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-700 focus:shadow-lg"
      >
        Saltar al contenido
      </a>

      {/* ✅ Sidebar integrado */}
      <Sidebar 
        isCollapsed={sidebarCollapsed} 
        onToggleCollapse={setSidebarCollapsed}
        className={sidebarClasses}
      />
      
      {/* ✅ Contenido principal */}
      <div className={mainContentClasses}>
        {/* Overlay para móvil - MEJORADO */}
        {!sidebarCollapsed && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity duration-300"
            onClick={handleCloseSidebarMobile}
          />
        )}
        
        {/* ✅ Header integrado */}
        <Header 
          onToggleSidebar={handleToggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          className={headerClasses}
        />
        
        {/* ✅ Área principal de contenido */}
        <main id="contenido" tabIndex={-1} className="flex-1 overflow-x-hidden overflow-y-auto">
          <div className={clsx(
            'h-full',
            layoutConfig.main.padding,
            layoutConfig.main.maxWidth
          )}>
            <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>}><Outlet /></Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
