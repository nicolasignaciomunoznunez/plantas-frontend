import { clsx } from 'clsx';

// Forma además de color, para que el estado se distinga sin depender del color:
// círculo = bien, rombo = atención, cuadrado = crítico, círculo gris = inactivo
const MARCA = {
  success: 'rounded-full bg-success-600',
  warning: 'rotate-45 rounded-[2px] bg-warning-500',
  error: 'rounded-[2px] bg-error-600',
  neutral: 'rounded-full border-2 border-secondary-400',
};

export default function MarcaEstado({ tono, className = '' }) {
  return <span aria-hidden="true" className={clsx('inline-block w-2.5 h-2.5 flex-shrink-0', MARCA[tono] || MARCA.neutral, className)} />;
}
