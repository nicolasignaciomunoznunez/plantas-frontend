import Campo from '../ui/Campo';
import Spinner from '../ui/Spinner';

// Formulario para editar nombre y correo
export default function FormularioEditarPerfil({ formData, onCambiarCampo, onGuardar, onCancelar, loading }) {
  const handleChange = (e) => onCambiarCampo(e.target.name, e.target.value);
  const handleSubmit = (e) => {
    e.preventDefault();
    onGuardar();
  };

  return (
    <section className="card max-w-2xl overflow-hidden" aria-labelledby="titulo-editar-perfil">
      <h2 id="titulo-editar-perfil" className="border-b border-secondary-200 px-4 py-3.5 text-base font-semibold text-secondary-900 font-sans sm:px-5">Editar perfil</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
          <Campo id="perfil-nombre" etiqueta="Nombre">
            <input id="perfil-nombre" type="text" name="nombre" autoComplete="name" value={formData.nombre} onChange={handleChange} className="input" required />
          </Campo>
          <Campo id="perfil-email" etiqueta="Correo">
            <input id="perfil-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} className="input" required />
          </Campo>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-secondary-200 bg-secondary-50 px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
          <button type="button" onClick={onCancelar} disabled={loading} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? <><Spinner /> Guardando...</> : 'Guardar cambios'}</button>
        </div>
      </form>
    </section>
  );
}
