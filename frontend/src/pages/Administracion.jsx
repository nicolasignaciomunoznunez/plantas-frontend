// pages/Administracion.jsx - VERSIÓN SIMPLIFICADA
import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import GestionUsuarios from '../components/administracion/GestionUsuarios';
import AsignacionPlantas from '../components/administracion/AsignacionPlantas';

export default function Administracion() {
  const { user } = useAuthStore();
  const [seccionActiva, setSeccionActiva] = useState('usuarios');

  const secciones = [
    { id: 'usuarios', nombre: 'Gestión de Usuarios', icono: '👥' },
    { id: 'asignacion', nombre: 'Asignación de Plantas', icono: '🏭' },
  ];

  console.log('🔧 [Administracion] Render - Sección:', seccionActiva);

  return (
    <div className="space-y-6">
      {/* Header del contenido */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-secondary-100">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Panel de Administración</h1>
            <p className="text-secondary-600 mt-2">
              Gestiona usuarios y asigna infraestructuras del sistema
            </p>
          </div>
          <div className="self-start sm:self-auto shrink-0 bg-primary-100 text-primary-800 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap">
            {user?.rol === 'superadmin' ? 'Super Administrador' : 'Administrador'}
          </div>
        </div>
      </div>

      {/* Navegación */}
      <div className="bg-white rounded-2xl p-2 sm:p-4 shadow-sm border border-secondary-100">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-4">
          {secciones.map((seccion) => (
            <button
              key={seccion.id}
              onClick={() => setSeccionActiva(seccion.id)}
              className={`min-h-[44px] px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-sm sm:text-base font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                seccionActiva === seccion.id
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
              }`}
            >
              <span className="text-lg sm:text-xl" aria-hidden="true">{seccion.icono}</span>
              {seccion.nombre}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido Dinámico */}
      <div className="bg-white rounded-2xl p-3 sm:p-6 shadow-sm border border-secondary-100">
        {seccionActiva === 'usuarios' && <GestionUsuarios />}
        {seccionActiva === 'asignacion' && <AsignacionPlantas />}
      </div>
    </div>
  );
}