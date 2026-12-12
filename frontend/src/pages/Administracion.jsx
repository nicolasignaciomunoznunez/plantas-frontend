// pages/Administracion.jsx - VERSIÓN SIMPLIFICADA
import { useState } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import GestionUsuarios from '../components/administracion/GestionUsuarios';
import AsignacionPlantas from '../components/administracion/AsignacionPlantas';

export default function Administracion() {
  const [seccionActiva, setSeccionActiva] = useState('usuarios');

  const secciones = [
    { id: 'usuarios', nombre: 'Usuarios' },
    { id: 'asignacion', nombre: 'Asignación de plantas' },
  ];

  console.log('🔧 [Administracion] Render - Sección:', seccionActiva);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Administración"
        descripcion="Gestiona los usuarios y asigna plantas a técnicos y clientes"
      />

      {/* Pestañas */}
      <div role="group" aria-label="Sección de administración" className="flex gap-6 border-b border-secondary-200">
        {secciones.map((seccion) => (
          <button
            key={seccion.id}
            type="button"
            aria-pressed={seccionActiva === seccion.id}
            onClick={() => setSeccionActiva(seccion.id)}
            className={`-mb-px border-b-2 py-3 text-sm font-semibold ${
              seccionActiva === seccion.id
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-secondary-600 hover:text-secondary-900'
            }`}
          >
            {seccion.nombre}
          </button>
        ))}
      </div>

      {/* Contenido Dinámico */}
      <div className="card p-3 sm:p-6">
        {seccionActiva === 'usuarios' && <GestionUsuarios />}
        {seccionActiva === 'asignacion' && <AsignacionPlantas />}
      </div>
    </div>
  );
}