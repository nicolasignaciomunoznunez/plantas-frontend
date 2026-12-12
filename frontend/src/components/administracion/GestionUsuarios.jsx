import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { authService } from '../../services/authService';
import { useConfirmacion } from '../../hooks/useConfirmacion';
import { esSuperAdmin, obtenerNombreRol, obtenerRolesAsignables, ROLES } from '../../utils/roles';
import Buscador from '../ui/Buscador';
import EstadoVacio from '../ui/EstadoVacio';
import Alerta from '../ui/Alerta';
import DialogoConfirmacion from '../ui/DialogoConfirmacion';

const iniciales = (nombre = '') => nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || '?';
const fecha = (v) => (v ? new Date(v).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

function EstadoCuenta({ verificado }) {
  return verificado ? (
    <span className="inline-block whitespace-nowrap rounded-md bg-success-50 px-2 py-0.5 text-xs font-semibold text-success-700">Activo</span>
  ) : (
    <span className="inline-block whitespace-nowrap rounded-md bg-warning-50 px-2 py-0.5 text-xs font-semibold text-warning-800">Sin verificar correo</span>
  );
}

// Rol editable en la misma fila (solo superadmin, y no sobre otro superadmin)
function SelectorRol({ usuario, editable, roles, ocupado, onCambiar }) {
  if (!editable) return <span className="text-secondary-700">{obtenerNombreRol(usuario.rol)}</span>;
  return (
    <select
      aria-label={`Rol de ${usuario.nombre}`}
      value={usuario.rol}
      disabled={ocupado}
      onChange={(e) => onCambiar(usuario, e.target.value)}
      className="input w-full lg:w-44"
    >
      {roles.map((rol) => <option key={rol} value={rol}>{obtenerNombreRol(rol)}</option>)}
    </select>
  );
}

const Avatar = ({ nombre }) => (
  <span aria-hidden="true" className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-secondary-200 text-xs font-bold text-secondary-700">
    {iniciales(nombre)}
  </span>
);

export default function GestionUsuarios() {
  const { user } = useAuthStore();
  const { confirmar, dialogo } = useConfirmacion();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cambiando, setCambiando] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [filtroRol, setFiltroRol] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const response = await authService.obtenerUsuarios();
      if (response.success) setUsuarios(response.usuarios || []);
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.response?.data?.message || 'No se pudieron cargar los usuarios.' });
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const puedeEditar = esSuperAdmin(user);
  const roles = obtenerRolesAsignables(user);

  const cambiarRol = async (usuario, nuevoRol) => {
    const ok = await confirmar({
      titulo: `¿Cambiar el rol de ${usuario.nombre}?`,
      mensaje: `Pasará de ${obtenerNombreRol(usuario.rol)} a ${obtenerNombreRol(nuevoRol)} y verá lo que corresponde a ese rol desde su próximo inicio de sesión.`,
      accion: 'Cambiar rol',
    });
    if (!ok) return;
    setCambiando(usuario.id);
    try {
      const r = await authService.actualizarRolUsuario(usuario.id, nuevoRol);
      if (!r.success) throw new Error(r.message);
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? { ...u, rol: nuevoRol } : u)));
      setAviso({ tipo: 'exito', texto: `${usuario.nombre} ahora es ${obtenerNombreRol(nuevoRol)}.` });
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.response?.data?.message || error.message || 'No se pudo cambiar el rol.' });
    } finally {
      setCambiando(null);
    }
  };

  // La lista no incluye al usuario actual: no puede cambiar su propio rol
  const otros = useMemo(() => usuarios.filter((u) => u.id !== user?.id), [usuarios, user?.id]);
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return otros.filter((u) =>
      (!filtroRol || u.rol === filtroRol) &&
      (!texto || u.nombre?.toLowerCase().includes(texto) || u.email?.toLowerCase().includes(texto))
    );
  }, [otros, filtroRol, busqueda]);

  const hayFiltros = filtroRol !== '' || busqueda !== '';

  const fila = (u) => ({ editable: puedeEditar && u.rol !== ROLES.SUPERADMIN, ocupado: cambiando === u.id });

  return (
    <div>
      {aviso && (
        <div className="px-4 pt-4 sm:px-5">
          <Alerta tipo={aviso.tipo} titulo={aviso.tipo === 'exito' ? 'Listo' : 'No se pudo completar'} detalle={aviso.texto} onCerrar={() => setAviso(null)} />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 sm:px-5 py-3 border-b border-secondary-200">
        <Buscador className="flex-1 sm:max-w-sm" valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o correo" etiqueta="Buscar usuarios" />
        <select aria-label="Filtrar por rol" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} className="input sm:w-48">
          <option value="">Todos los roles</option>
          {Object.values(ROLES).map((rol) => <option key={rol} value={rol}>{obtenerNombreRol(rol)}</option>)}
        </select>
        <div className="flex items-center gap-3 text-sm text-secondary-500 sm:ml-auto">
          <span>{filtrados.length === otros.length ? `${otros.length} usuarios` : `${filtrados.length} de ${otros.length}`}</span>
          <button type="button" onClick={cargar} disabled={cargando} className="font-semibold text-primary-700 hover:text-primary-800 disabled:opacity-50">Actualizar</button>
        </div>
      </div>

      {cargando && usuarios.length === 0 ? (
        <div className="animate-pulse divide-y divide-secondary-100" aria-busy="true" aria-label="Cargando usuarios">
          {[0, 1, 2].map((i) => <div key={i} className="flex gap-3 px-5 py-4"><div className="h-8 w-8 rounded-full bg-secondary-200" /><div className="h-4 flex-1 rounded bg-secondary-200" /></div>)}
        </div>
      ) : filtrados.length === 0 ? (
        otros.length === 0 ? (
          <EstadoVacio titulo="Por ahora solo existe tu cuenta" texto="Los usuarios aparecerán aquí cuando se registren." />
        ) : (
          <EstadoVacio titulo="No hay usuarios con estos filtros" texto="Prueba con otro nombre o rol.">
            {hayFiltros && <button onClick={() => { setBusqueda(''); setFiltroRol(''); }} className="btn-secondary">Limpiar filtros</button>}
          </EstadoVacio>
        )
      ) : (
        <>
          <table className="hidden lg:table w-full text-sm">
            <thead className="bg-secondary-50 text-xs text-secondary-500">
              <tr>
                <th scope="col" className="text-left font-semibold px-5 py-2.5">Usuario</th>
                <th scope="col" className="w-[22%] text-left font-semibold px-3 py-2.5">Rol</th>
                <th scope="col" className="w-[17%] text-left font-semibold px-3 py-2.5">Estado</th>
                <th scope="col" className="w-[15%] text-left font-semibold px-3 py-2.5">Último acceso</th>
                <th scope="col" className="w-[15%] text-left font-semibold px-5 py-2.5">Registrado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {filtrados.map((u) => (
                <tr key={u.id} className="hover:bg-secondary-50/60">
                  <th scope="row" className="px-5 py-3 text-left font-normal">
                    <span className="flex items-center gap-3">
                      <Avatar nombre={u.nombre} />
                      <span className="min-w-0">
                        <span className="block font-medium text-secondary-900">{u.nombre}</span>
                        <span className="block truncate text-[13px] text-secondary-500">{u.email}</span>
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-3"><SelectorRol usuario={u} roles={roles} onCambiar={cambiarRol} {...fila(u)} /></td>
                  <td className="px-3 py-3"><EstadoCuenta verificado={u.estaVerificado} /></td>
                  <td className="px-3 py-3 text-secondary-500">{fecha(u.ultimoInicioSesion)}</td>
                  <td className="px-5 py-3 text-secondary-500">{fecha(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="lg:hidden divide-y divide-secondary-100">
            {filtrados.map((u) => (
              <li key={u.id} className="px-4 py-3.5">
                <div className="flex items-start gap-3">
                  <Avatar nombre={u.nombre} />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-secondary-900 font-sans">{u.nombre}</h3>
                    <p className="truncate text-[13px] text-secondary-500">{u.email}</p>
                  </div>
                  <EstadoCuenta verificado={u.estaVerificado} />
                </div>
                <div className="mt-2 pl-11"><SelectorRol usuario={u} roles={roles} onCambiar={cambiarRol} {...fila(u)} /></div>
              </li>
            ))}
          </ul>
        </>
      )}

      {!puedeEditar && otros.length > 0 && (
        <p className="border-t border-secondary-200 px-5 py-3 text-[13px] text-secondary-500">Solo un super administrador puede cambiar roles.</p>
      )}
      <DialogoConfirmacion {...dialogo} />
    </div>
  );
}
