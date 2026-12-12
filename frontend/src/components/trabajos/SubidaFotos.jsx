import { useState, useRef, useId } from 'react';

/**
 * Selector de fotos con vista previa, compartido por incidencias y mantenimientos.
 * - `etiqueta`: completa el texto "Fotos antes/después del ___" (ej. 'trabajo', 'mantenimiento').
 * - `devolverArchivos`: si es true, `onFotosChange` recibe solo los File; si no, los objetos
 *   completos ({ file, preview, nombre, tamaño }).
 */
export default function SubidaFotos({
  tipo,
  onFotosChange,
  fotosExistentes = [],
  etiqueta = 'trabajo',
  devolverArchivos = true
}) {
  const [fotos, setFotos] = useState(fotosExistentes);
  const fileInputRef = useRef();
  const inputId = useId();
  const abrirSelector = () => fileInputRef.current?.click();

  const notificar = (lista) => {
    onFotosChange(devolverArchivos ? lista.map(f => f.file) : lista);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const nuevasFotos = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      nombre: file.name,
      tamaño: (file.size / 1024 / 1024).toFixed(2) + ' MB'
    }));

    const todasFotos = [...fotos, ...nuevasFotos];
    setFotos(todasFotos);
    notificar(todasFotos);
  };

  const eliminarFoto = (index) => {
    const nuevasFotos = fotos.filter((_, i) => i !== index);
    setFotos(nuevasFotos);
    notificar(nuevasFotos);
  };

  const momento = tipo === 'antes' ? 'antes' : 'después';

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <p className="text-[13px] font-semibold text-secondary-700">
          <label htmlFor={inputId}>Fotos {momento} del {etiqueta}</label>
          <span className="ml-1 font-normal text-secondary-500">(opcional)</span>
        </p>
        {fotos.length > 0 && <span className="text-xs text-secondary-500">{fotos.length} de 10</span>}
      </div>

      {/* Área de subida: en móvil abre la cámara o la galería */}
      <div
        className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-lg border border-dashed border-secondary-400 px-3.5 py-3 text-sm text-secondary-600 transition-colors hover:border-primary-500 hover:bg-primary-50"
        role="button"
        tabIndex={0}
        aria-label={`Subir fotos ${momento} del ${etiqueta}`}
        onClick={abrirSelector}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirSelector();
          }
        }}
      >
        <svg aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-secondary-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        <span className="flex-1">
          <span className="font-semibold text-primary-700">Tomar o elegir fotos</span>
        </span>
        <span className="hidden text-xs text-secondary-500 sm:inline">PNG, JPG o WEBP · hasta 10 MB c/u</span>
      </div>

      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Vista previa de fotos */}
      {fotos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {fotos.map((foto, index) => (
            <li key={index} className="relative">
              <img
                src={foto.preview}
                alt={`Vista previa de ${foto.nombre || `la foto ${index + 1}`}`}
                className="h-16 w-16 rounded-md border border-secondary-200 object-cover"
              />
              <button
                type="button"
                onClick={() => eliminarFoto(index)}
                aria-label={`Eliminar foto ${foto.nombre || index + 1}`}
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-secondary-900 text-white shadow"
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
