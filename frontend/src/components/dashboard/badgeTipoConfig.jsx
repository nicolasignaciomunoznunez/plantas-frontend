// Configuración y utilidades de BadgeTipo (sin JSX, reutilizables fuera del componente)

export const BADGE_TIPO_CONFIG = {
  sizes: {
    sm: {
      text: 'text-xs',
      padding: 'px-2 py-0.5',
      icon: 'text-xs'
    },
    md: {
      text: 'text-xs sm:text-sm',
      padding: 'px-2.5 py-1',
      icon: 'text-sm'
    },
    lg: {
      text: 'text-sm sm:text-base',
      padding: 'px-3 py-1.5',
      icon: 'text-base'
    }
  },

  tipos: {
    // ✅ Tipos de mantenimiento
    preventivo: {
      clase: 'bg-primary-50 text-primary-700 border-primary-200 shadow-soft',
      texto: 'Preventivo',
      icono: '🛡️',
      descripcion: 'Mantenimiento planificado para prevenir fallos'
    },
    correctivo: {
      clase: 'bg-warning-50 text-warning-700 border-warning-200 shadow-soft',
      texto: 'Correctivo',
      icono: '🔧',
      descripcion: 'Reparación tras una falla identificada'
    },
    emergencia: {
      clase: 'bg-error-50 text-error-700 border-error-200 shadow-soft',
      texto: 'Emergencia',
      icono: '🚨',
      descripcion: 'Intervención urgente por fallo crítico'
    },
    programado: {
      clase: 'bg-secondary-50 text-secondary-700 border-secondary-200 shadow-soft',
      texto: 'Programado',
      icono: '📅',
      descripcion: 'Actividad agendada en el calendario'
    },
    rutinario: {
      clase: 'bg-success-50 text-success-700 border-success-200 shadow-soft',
      texto: 'Rutinario',
      icono: '🔄',
      descripcion: 'Tarea periódica de operación'
    },
    
    // ✅ Tipos adicionales para incidencias
    electrico: {
      clase: 'bg-purple-50 text-purple-700 border-purple-200 shadow-soft',
      texto: 'Eléctrico',
      icono: '⚡',
      descripcion: 'Problema en sistema eléctrico'
    },
    mecanico: {
      clase: 'bg-orange-50 text-orange-700 border-orange-200 shadow-soft',
      texto: 'Mecánico',
      icono: '⚙️',
      descripcion: 'Falla en componentes mecánicos'
    },
    hidraulico: {
      clase: 'bg-primary-50 text-primary-700 border-primary-200 shadow-soft',
      texto: 'Hidráulico',
      icono: '💧',
      descripcion: 'Problema en sistema de agua'
    },
    electronico: {
      clase: 'bg-cyan-50 text-cyan-700 border-cyan-200 shadow-soft',
      texto: 'Electrónico',
      icono: '🔌',
      descripcion: 'Falla en componentes electrónicos'
    },

    // ✅ Estado por defecto
    desconocido: {
      clase: 'bg-secondary-100 text-secondary-600 border-secondary-200 shadow-soft',
      texto: 'Desconocido',
      icono: '❓',
      descripcion: 'Tipo no especificado'
    }
  }
};

// 🎯 Hook personalizado para usar tipos del badge
export function useBadgeTipos() {
  const obtenerConfigTipo = (tipo) => {
    return BADGE_TIPO_CONFIG.tipos[tipo] || BADGE_TIPO_CONFIG.tipos.desconocido;
  };

  const obtenerTiposPorCategoria = (categoria) => {
    const categorias = {
      mantenimiento: ['preventivo', 'correctivo', 'emergencia', 'programado', 'rutinario'],
      incidencias: ['electrico', 'mecanico', 'hidraulico', 'electronico']
    };
    
    return categorias[categoria] || [];
  };

  const filtrarTiposDisponibles = (tipos) => {
    return tipos.filter(tipo => BADGE_TIPO_CONFIG.tipos[tipo]);
  };

  return {
    obtenerConfigTipo,
    obtenerTiposPorCategoria,
    filtrarTiposDisponibles,
    todosLosTipos: Object.keys(BADGE_TIPO_CONFIG.tipos).filter(tipo => tipo !== 'desconocido')
  };
}

// 🎯 Utilidad para obtener colores consistentes
export const obtenerColorTipo = (tipo) => {
  const config = BADGE_TIPO_CONFIG.tipos[tipo] || BADGE_TIPO_CONFIG.tipos.desconocido;
  const clases = config.clase.split(' ');
  const bgColor = clases.find(clase => clase.startsWith('bg-'));
  const textColor = clases.find(clase => clase.startsWith('text-'));
  
  return {
    fondo: bgColor || 'bg-secondary-100',
    texto: textColor || 'text-secondary-600'
  };
};
