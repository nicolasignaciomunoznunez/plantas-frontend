// components/dashboard/BadgeEstado.jsx
import React from 'react';
import { clsx } from 'clsx';
import { BADGE_CONFIG } from './badgeEstadoConfig';

// 🎨 Configuración centralizada para consistencia

// 🎯 Interface de props para mejor autocompletado
/**
 * @typedef {Object} BadgeEstadoProps
 * @property {'pendiente'|'en_progreso'|'resuelto'|'completado'|'programado'|'optimal'|'attention'|'critical'} estado
 * @property {'sm'|'md'|'lg'} [size='md']
 * @property {boolean} [showIcon=true]
 * @property {string} [className]
 */

/**
 * Componente BadgeEstado - Muestra estados con iconos y colores consistentes
 * @param {BadgeEstadoProps} props
 */
export default function BadgeEstado({ 
  estado, 
  size = 'md', 
  showIcon = true,
  className = ''
}) {
  // 🛡️ Validación de estado
  const estadoValido = BADGE_CONFIG.estados[estado] || BADGE_CONFIG.estados.desconocido;
  const tamañoConfig = BADGE_CONFIG.sizes[size];

  // 🎨 Clases base responsivas
  const baseClasses = clsx(
    'inline-flex items-center gap-1.5 rounded-full font-medium border transition-all duration-200',
    tamañoConfig.text,
    tamañoConfig.padding,
    estadoValido.clase,
    className
  );

  return (
    <span className={baseClasses}>
      {showIcon && (
        <span className={`flex-shrink-0 ${tamañoConfig.icon}`}>
          {estadoValido.icono}
        </span>
      )}
      <span className="whitespace-nowrap">
        {estadoValido.texto}
      </span>
    </span>
  );
}

// 🎯 Componente adicional: BadgeContador para estados con números
/**
 * Badge especial para mostrar conteos con estado
 */
export function BadgeContador({ 
  estado, 
  count, 
  size = 'md',
  showZero = false 
}) {
  if (!showZero && (!count || count === 0)) return null;

  const estadoValido = BADGE_CONFIG.estados[estado] || BADGE_CONFIG.estados.desconocido;
  const tamañoConfig = BADGE_CONFIG.sizes[size];

  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 rounded-full font-medium border transition-all duration-200',
      tamañoConfig.text,
      tamañoConfig.padding,
      estadoValido.clase
    )}>
      <span className={tamañoConfig.icon}>
        {estadoValido.icono}
      </span>
      <span className="font-semibold">
        {count}
      </span>
    </span>
  );
}
