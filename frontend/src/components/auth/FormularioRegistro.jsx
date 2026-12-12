import { Link } from 'react-router-dom';
import LayoutAuth from './LayoutAuth';
import TarjetaAuth from './TarjetaAuth';
import CampoAuth from './CampoAuth';
import BotonEnviarAuth from './BotonEnviarAuth';

// Primer paso del registro: datos de la cuenta. Toda cuenta nueva es de cliente
// (el rol lo cambia un administrador), así que no se pregunta.
export default function FormularioRegistro({ formData, onCambiarCampo, onRegistrar, error, cargando }) {
  const handleChange = (e) => onCambiarCampo(e.target.name, e.target.value);
  const handleSubmit = (e) => {
    e.preventDefault();
    onRegistrar();
  };

  return (
    <LayoutAuth>
      <TarjetaAuth
        titulo="Crea tu cuenta"
        subtitulo="Te enviaremos un código para verificar tu correo."
        error={error}
        pie={<>¿Ya tienes cuenta? <Link to="/login" className="font-semibold text-primary-700 hover:text-primary-800">Inicia sesión</Link></>}
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <CampoAuth id="nombre" etiqueta="Nombre y apellido" autoComplete="name" required value={formData.nombre} onChange={handleChange} />
          <CampoAuth id="email" etiqueta="Correo" type="email" autoComplete="email" required value={formData.email} onChange={handleChange} placeholder="tu@empresa.cl" />
          <CampoAuth id="password" etiqueta="Contraseña" type="password" autoComplete="new-password" required value={formData.password} onChange={handleChange} />
          <CampoAuth id="confirmPassword" etiqueta="Repite la contraseña" type="password" autoComplete="new-password" required value={formData.confirmPassword} onChange={handleChange} />
          <BotonEnviarAuth cargando={cargando} texto="Crear cuenta" textoCargando="Creando cuenta..." />
        </form>
      </TarjetaAuth>
    </LayoutAuth>
  );
}
