import { formatearFechaPerfil } from '../../domain/perfil';
import { obtenerNombreRol } from '../../utils/roles';

const Fila = ({ etiqueta, children }) => (
  <div className="grid gap-1 px-4 py-3 sm:grid-cols-[200px_1fr] sm:gap-4 sm:px-5">
    <dt className="text-sm text-secondary-500">{etiqueta}</dt>
    <dd className="text-sm text-secondary-900">{children}</dd>
  </div>
);

// Datos de la cuenta, solo lectura, como una lista simple
export default function InfoPerfil({ user }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card overflow-hidden" aria-labelledby="titulo-datos-personales">
        <h2 id="titulo-datos-personales" className="border-b border-secondary-200 px-4 py-3.5 text-base font-semibold text-secondary-900 font-sans sm:px-5">Datos personales</h2>
        <dl className="divide-y divide-secondary-100">
          <Fila etiqueta="Nombre">{user.nombre}</Fila>
          <Fila etiqueta="Correo">{user.email}</Fila>
          <Fila etiqueta="Rol">{obtenerNombreRol(user.rol)}</Fila>
        </dl>
      </section>

      <section className="card overflow-hidden" aria-labelledby="titulo-cuenta">
        <h2 id="titulo-cuenta" className="border-b border-secondary-200 px-4 py-3.5 text-base font-semibold text-secondary-900 font-sans sm:px-5">Cuenta</h2>
        <dl className="divide-y divide-secondary-100">
          <Fila etiqueta="Correo verificado">
            {user.estaVerificado ? (
              <span className="font-semibold text-success-700">Sí</span>
            ) : (
              <span className="font-semibold text-warning-800">Pendiente</span>
            )}
          </Fila>
          <Fila etiqueta="Miembro desde">{user.creadoEn ? formatearFechaPerfil(user.creadoEn) : '—'}</Fila>
          <Fila etiqueta="Último acceso">{user.ultimoInicioSesion ? formatearFechaPerfil(user.ultimoInicioSesion) : '—'}</Fila>
        </dl>
      </section>
    </div>
  );
}
