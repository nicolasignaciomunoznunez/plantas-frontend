import Alerta from '../ui/Alerta';

// Mensaje de éxito o error tras guardar
export default function MensajePerfil({ mensaje }) {
  if (!mensaje.texto) return null;
  return <Alerta tipo={mensaje.tipo === 'success' ? 'exito' : 'error'} titulo={mensaje.texto} />;
}
