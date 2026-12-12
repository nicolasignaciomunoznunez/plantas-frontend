import { useState } from 'react';
import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import PestanasFiltro from '../components/ui/PestanasFiltro';
import GestionUsuarios from '../components/administracion/GestionUsuarios';
import AsignacionPlantas from '../components/administracion/AsignacionPlantas';

const SECCIONES = [
  { valor: 'usuarios', etiqueta: 'Usuarios' },
  { valor: 'asignacion', etiqueta: 'Asignación de plantas' },
];

export default function Administracion() {
  const [seccion, setSeccion] = useState('usuarios');

  return (
    <div className="space-y-5 sm:space-y-6">
      <EncabezadoPagina titulo="Administración" descripcion="Usuarios, roles y asignación de plantas a técnicos y clientes" />

      <section className="card overflow-hidden" aria-label="Administración">
        <PestanasFiltro pestanas={SECCIONES} valor={seccion} onCambiar={setSeccion} etiqueta="Sección de administración" />
        {seccion === 'usuarios' && <GestionUsuarios />}
        {seccion === 'asignacion' && (
          <div className="p-4 sm:p-5"><AsignacionPlantas /></div>
        )}
      </section>
    </div>
  );
}
