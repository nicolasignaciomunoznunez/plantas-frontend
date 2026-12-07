import { useEffect, useState } from 'react';

// Muestra un aviso cuando alguna petición a la API tarda más de lo normal
// (por ejemplo, mientras el backend en Render despierta tras estar inactivo).
export default function AvisoServidorLento() {
  const [lentas, setLentas] = useState(0);

  useEffect(() => {
    const onSlow = (e) => setLentas(e.detail);
    window.addEventListener('api:slow', onSlow);
    return () => window.removeEventListener('api:slow', onSlow);
  }, []);

  if (lentas === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-white border border-primary-200 shadow-lg rounded-xl px-4 py-3 text-sm text-secondary-700 max-w-[calc(100vw-2rem)]"
    >
      <span className="animate-spin rounded-full h-4 w-4 border-2 border-primary-200 border-t-primary-600 shrink-0" />
      <span>Conectando con el servidor. La primera carga puede tardar hasta un minuto.</span>
    </div>
  );
}
