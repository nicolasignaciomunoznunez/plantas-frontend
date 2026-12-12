// Campo de búsqueda con lupa, para la barra de filtros de una lista
export default function Buscador({ valor, onCambiar, placeholder, etiqueta, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5-5m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        placeholder={placeholder}
        aria-label={etiqueta || placeholder}
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        className="input pl-9"
      />
    </div>
  );
}
