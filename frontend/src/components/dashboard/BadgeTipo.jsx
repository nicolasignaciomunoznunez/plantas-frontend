// components/dashboard/BadgeTipo.jsx
import React from 'react';
import { clsx } from 'clsx';
import { BADGE_TIPO_CONFIG } from './badgeTipoConfig';

// 🎨 Configuración centralizada usando tu Design System

// 🎯 Interface de props para mejor autocompletado
/**
 * @typedef {Object} BadgeTipoProps
 * @property {'preventivo'|'correctivo'|'emergencia'|'programado'|'rutinario'|'electrico'|'mecanico'|'hidraulico'|'electronico'} tipo
 * @property {'sm'|'md'|'lg'} [size='md']
 * @property {boolean} [showIcon=true]
 * @property {boolean} [showTooltip=false]
 * @property {string} [className]
 * @property {React.ReactNode} [customIcon]
 */

/**
 * Componente BadgeTipo - Muestra tipos de mantenimiento/incidencias con iconos y colores
 * @param {BadgeTipoProps} props
 */
export default function BadgeTipo({ 
  tipo, 
  size = 'md', 
  showIcon = true,
  showTooltip = false,
  className = '',
  customIcon
}) {
  // 🛡️ Validación de tipo
  const tipoValido = BADGE_TIPO_CONFIG.tipos[tipo] || BADGE_TIPO_CONFIG.tipos.desconocido;
  const tamañoConfig = BADGE_TIPO_CONFIG.sizes[size];

  // 🎨 Clases base responsivas
  const baseClasses = clsx(
    'inline-flex items-center gap-1.5 rounded-full font-medium border transition-all duration-200 hover:shadow-medium',
    tamañoConfig.text,
    tamañoConfig.padding,
    tipoValido.clase,
    className
  );

  // 🎯 Contenido del badge
  const badgeContent = (
    <span className={baseClasses}>
      {showIcon && (
        <span className={`flex-shrink-0 ${tamañoConfig.icon}`}>
          {customIcon || tipoValido.icono}
        </span>
      )}
      <span className="whitespace-nowrap font-sans font-medium">
        {tipoValido.texto}
      </span>
    </span>
  );

  // 🎯 Tooltip opcional
  if (showTooltip) {
    return (
      <div className="relative group">
        {badgeContent}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-secondary-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-large">
          {tipoValido.descripcion}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-secondary-800"></div>
        </div>
      </div>
    );
  }

  return badgeContent;
}

// 🎯 Componente adicional: BadgeTipoConPrioridad
/**
 * Badge especial que muestra tipo con indicador de prioridad
 */
export function BadgeTipoConPrioridad({ 
  tipo, 
  prioridad = 'media',
  size = 'md' 
}) {
  const prioridadConfig = {
    baja: 'border-l-4 border-l-success-400',
    media: 'border-l-4 border-l-warning-400',
    alta: 'border-l-4 border-l-error-400',
    critica: 'border-l-4 border-l-error-600 animate-pulse'
  };

  return (
    <div className="relative">
      <BadgeTipo 
        tipo={tipo} 
        size={size}
        className={prioridadConfig[prioridad]}
      />
    </div>
  );
}

// 🎯 Componente para grupo de badges
export function GrupoBadgesTipos({ tipos, size = 'sm', maxMostrar = 3 }) {
  const tiposMostrados = tipos.slice(0, maxMostrar);
  const tiposOcultos = tipos.slice(maxMostrar);

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {tiposMostrados.map((tipo) => (
        <BadgeTipo
          key={tipo}
          tipo={tipo}
          size={size}
          showTooltip={true}
        />
      ))}
      
      {tiposOcultos.length > 0 && (
        <span className={clsx(
          'bg-secondary-100 text-secondary-600 rounded-full font-medium border border-secondary-200',
          BADGE_TIPO_CONFIG.sizes[size].text,
          BADGE_TIPO_CONFIG.sizes[size].padding
        )}>
          +{tiposOcultos.length}
        </span>
      )}
    </div>
  );
}
