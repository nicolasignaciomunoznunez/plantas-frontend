import { ESTADOS } from './formato';

export default function EstadoCotizacion({ estado }) {
  const info = ESTADOS[estado] || { etiqueta: estado, clase: 'bg-secondary-100 text-secondary-700' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${info.clase}`}>
      {info.etiqueta}
    </span>
  );
}
