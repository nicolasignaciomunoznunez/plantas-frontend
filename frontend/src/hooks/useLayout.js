import { useState, useCallback } from 'react';

// 🎯 Hook personalizado para gestión del layout (OPCIONAL)
export function useLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarCollapsed(true);
  }, []);

  const openSidebar = useCallback(() => {
    setSidebarCollapsed(false);
  }, []);

  return {
    sidebarCollapsed,
    toggleSidebar,
    closeSidebar,
    openSidebar
  };
}
