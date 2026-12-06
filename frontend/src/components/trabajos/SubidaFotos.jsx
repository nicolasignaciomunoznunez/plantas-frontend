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

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label htmlFor={inputId} className="block text-sm font-medium text-secondary-700">
          Fotos {tipo === 'antes' ? 'antes' : 'después'} del {etiqueta}
        </label>
        <span className="text-xs text-secondary-500">
          {fotos.length} / 10 fotos
        </span>
      </div>

      {/* Área de subida */}
      <div
        className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 hover:border-primary-400 hover:bg-primary-50 border-secondary-300 bg-secondary-50"
        role="button"
        tabIndex={0}
        aria-label={`Subir fotos ${tipo === 'antes' ? 'antes' : 'después'} del ${etiqueta}`}
        onClick={abrirSelector}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            abrirSelector();
          }
        }}
      >
        <svg className="mx-auto h-12 w-12 text-secondary-500" stroke="currentColor" fill="none" viewBox="0 0 48 48">
          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="mt-2">
          <p className="text-sm font-medium text-secondary-900">
            Haz clic para subir fotos
          </p>
          <p className="text-xs text-secondary-500">
            PNG, JPG, WEBP hasta 10MB cada una
          </p>
        </div>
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {fotos.map((foto, index) => (
            <div key={index} className="relative group">
              <img
                src={foto.preview}
                alt={`Vista previa de ${foto.nombre || `la foto ${index + 1}`}`}
                className="w-full h-24 object-cover rounded-lg border border-secondary-200"
              />
              <button
                type="button"
                onClick={() => eliminarFoto(index)}
                aria-label={`Eliminar foto ${foto.nombre || index + 1}`}
                className="absolute -top-2 -right-2 bg-error-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200"
              >
                <span aria-hidden="true">×</span>
              </button>
              <div className="text-xs text-secondary-500 truncate mt-1">
                {foto.nombre}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
