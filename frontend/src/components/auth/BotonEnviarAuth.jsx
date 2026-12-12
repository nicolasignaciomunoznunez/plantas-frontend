import Spinner from '../ui/Spinner';

// Botón principal de los formularios de acceso, con estado de carga
export default function BotonEnviarAuth({ cargando, texto, textoCargando }) {
  return (
    <button type="submit" disabled={cargando} className="btn-primary w-full">
      {cargando ? <><Spinner /> {textoCargando}</> : texto}
    </button>
  );
}
