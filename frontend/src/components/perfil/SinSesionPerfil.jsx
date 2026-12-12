import EstadoVacio from '../ui/EstadoVacio';

// Aviso cuando se entra al perfil sin haber iniciado sesión
export default function SinSesionPerfil({ onIrALogin }) {
  return (
    <div className="card mx-auto max-w-md">
      <EstadoVacio titulo="No has iniciado sesión" texto="Inicia sesión para ver tu perfil.">
        <button type="button" onClick={onIrALogin} className="btn-primary">Ir a iniciar sesión</button>
      </EstadoVacio>
    </div>
  );
}
