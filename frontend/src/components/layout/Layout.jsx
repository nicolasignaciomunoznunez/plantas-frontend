import { Outlet } from 'react-router-dom';
import { useState, Suspense } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import BarraInferior from './BarraInferior';

// Estructura de la plataforma: menú lateral oscuro, encabezado delgado y contenido.
// En móvil el menú lateral es un cajón y la navegación principal va en la barra inferior.
export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-secondary-50">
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

      <Sidebar isCollapsed={sidebarCollapsed} onToggleCollapse={setSidebarCollapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main
          id="contenido"
          tabIndex={-1}
          className="flex-1 px-3 py-4 sm:p-6 lg:px-8 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8"
        >
          <div className="mx-auto w-full max-w-7xl">
            <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      <BarraInferior />
    </div>
  );
}
