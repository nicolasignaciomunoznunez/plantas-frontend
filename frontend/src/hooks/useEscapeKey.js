import { useEffect, useRef } from 'react';

/**
 * Ejecuta `onEscape` cuando se presiona la tecla Escape mientras `activo` es true.
 * Siempre llama a la versión más reciente del callback, sin volver a registrar el listener.
 */
export function useEscapeKey(activo, onEscape) {
  const callbackRef = useRef(onEscape);

  useEffect(() => {
    callbackRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!activo) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') callbackRef.current?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activo]);
}
