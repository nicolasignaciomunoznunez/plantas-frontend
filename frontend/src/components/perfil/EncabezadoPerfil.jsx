import EncabezadoPagina from '../ui/EncabezadoPagina';

// Encabezado del perfil con acciones (editar / cambiar contraseña)
export default function EncabezadoPerfil({ mostrarAcciones, onEditar, onCambiarContraseña }) {
  return (
    <EncabezadoPagina
      titulo="Mi perfil"
      descripcion="Tu información personal y la seguridad de tu cuenta"
      acciones={mostrarAcciones && (
        <>
          <button onClick={onCambiarContraseña} className="btn-secondary">Cambiar contraseña</button>
          <button onClick={onEditar} className="btn-primary">Editar perfil</button>
        </>
      )}
    />
  );
}
