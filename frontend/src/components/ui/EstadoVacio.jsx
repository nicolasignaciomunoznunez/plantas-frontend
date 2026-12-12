// Mensaje dentro de una lista o tarjeta cuando no hay nada que mostrar. Las acciones van como hijos.
export default function EstadoVacio({ titulo, texto, children, className = '' }) {
  return (
    <div className={`px-5 py-12 text-center ${className}`}>
      <h2 className="text-base font-semibold text-secondary-900 font-sans">{titulo}</h2>
      {texto && <p className="mx-auto mt-1 max-w-md text-sm text-secondary-500">{texto}</p>}
      {children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
