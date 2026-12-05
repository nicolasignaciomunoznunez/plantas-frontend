import { useNavigate } from 'react-router-dom';
import { usePerfil } from '../hooks/usePerfil';
import SinSesionPerfil from '../components/perfil/SinSesionPerfil';
import EncabezadoPerfil from '../components/perfil/EncabezadoPerfil';
import MensajePerfil from '../components/perfil/MensajePerfil';
import InfoPerfil from '../components/perfil/InfoPerfil';
import FormularioEditarPerfil from '../components/perfil/FormularioEditarPerfil';
import FormularioContraseña from '../components/perfil/FormularioContraseña';

export default function ProfilePage() {
  const navigate = useNavigate();
  const perfil = usePerfil();
  const { user, modoEdicion, modoCambioContraseña } = perfil;

  if (!user) {
    return <SinSesionPerfil onIrALogin={() => navigate('/login')} />;
  }

  const enVista = !modoEdicion && !modoCambioContraseña;

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        <EncabezadoPerfil
          nombre={user.nombre}
          mostrarAcciones={enVista}
          onEditar={perfil.iniciarEdicion}
          onCambiarContraseña={perfil.iniciarCambioContraseña}
        />

        <MensajePerfil mensaje={perfil.mensaje} />

        {enVista && <InfoPerfil user={user} />}

        {modoEdicion && (
          <FormularioEditarPerfil
            formData={perfil.formData}
            onCambiarCampo={perfil.cambiarCampoPerfil}
            onGuardar={perfil.guardarPerfil}
            onCancelar={perfil.cancelarEdicion}
            loading={perfil.loading}
          />
        )}

        {modoCambioContraseña && (
          <FormularioContraseña
            passwordData={perfil.passwordData}
            onCambiarCampo={perfil.cambiarCampoContraseña}
            onGuardar={perfil.guardarContraseña}
            onCancelar={perfil.cancelarCambioContraseña}
            loading={perfil.loading}
          />
        )}
      </div>
    </div>
  );
}
