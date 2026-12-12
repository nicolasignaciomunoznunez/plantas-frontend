import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';
import { LARGO_MINIMO_CONTRASEÑA } from '../../domain/perfil';

// Formulario para cambiar la contraseña
export default function FormularioContraseña({ passwordData, onCambiarCampo, onGuardar, onCancelar, loading }) {
  const handleChange = (e) => onCambiarCampo(e.target.name, e.target.value);
  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar();
  };

  return (
    <section className="card max-w-lg overflow-hidden" aria-labelledby="titulo-cambiar-clave">
      <h2 id="titulo-cambiar-clave" className="border-b border-secondary-200 px-4 py-3.5 text-base font-semibold text-secondary-900 font-sans sm:px-5">Cambiar contraseña</h2>
      <form onSubmit={handleSubmit}>
        <div className="space-y-5 p-4 sm:p-5">
          <Campo id="perfil-password-actual" etiqueta="Contraseña actual">
            <input id="perfil-password-actual" type="password" name="contraseñaActual" autoComplete="current-password" value={passwordData.contraseñaActual} onChange={handleChange} className="input" required />
          </Campo>
          <Campo id="perfil-password-nueva" etiqueta="Contraseña nueva" ayuda={`Mínimo ${LARGO_MINIMO_CONTRASEÑA} caracteres.`}>
            <input id="perfil-password-nueva" type="password" name="nuevaContraseña" autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASEÑA} value={passwordData.nuevaContraseña} onChange={handleChange} className="input" required />
          </Campo>
          <Campo id="perfil-password-confirmar" etiqueta="Repite la contraseña nueva">
            <input id="perfil-password-confirmar" type="password" name="confirmarContraseña" autoComplete="new-password" minLength={LARGO_MINIMO_CONTRASEÑA} value={passwordData.confirmarContraseña} onChange={handleChange} className="input" required />
          </Campo>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-secondary-200 bg-secondary-50 px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
          <button type="button" onClick={onCancelar} disabled={loading} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? <><Spinner /> Guardando...</> : 'Cambiar contraseña'}</button>
        </div>
      </form>
    </section>
  );
}
