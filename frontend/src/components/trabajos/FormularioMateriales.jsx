import { useState } from 'react';
import { UNIDADES_MATERIAL, crearMaterialVacio, subtotalMaterial, totalMateriales } from '../../domain/trabajos';

/**
 * Lista editable de materiales usados en un trabajo.
 * `campoNombre` es la propiedad del nombre: 'nombre' (incidencias) o 'material_nombre' (mantenimientos).
 */
export default function FormularioMateriales({ onMaterialesChange, materialesIniciales = [], campoNombre = 'nombre' }) {
  const [materiales, setMateriales] = useState(materialesIniciales);

  const actualizarLista = (nuevosMateriales) => {
    setMateriales(nuevosMateriales);
    onMaterialesChange(nuevosMateriales);
  };

  const agregarMaterial = () => actualizarLista([...materiales, crearMaterialVacio(campoNombre)]);

  const actualizarMaterial = (index, campo, valor) => actualizarLista(
    materiales.map((material, i) => (i === index ? { ...material, [campo]: valor } : material))
  );

  const eliminarMaterial = (index) => actualizarLista(materiales.filter((_, i) => i !== index));

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="block text-sm font-medium text-secondary-700">
          Materiales utilizados
        </p>
        <button
          type="button"
          onClick={agregarMaterial}
          className="px-3 py-1 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors"
        >
          + Agregar
        </button>
      </div>

      {materiales.length === 0 ? (
        <div className="text-center py-6 bg-secondary-50 rounded-lg border border-dashed border-secondary-300">
          <svg className="mx-auto h-8 w-8 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="mt-2 text-sm text-secondary-500">No hay materiales agregados</p>
        </div>
      ) : (
        <div className="space-y-3">
          {materiales.map((material, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-white border border-secondary-200 rounded-lg">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Nombre del material"
                  aria-label={`Nombre del material ${index + 1}`}
                  value={material[campoNombre]}
                  onChange={(e) => actualizarMaterial(index, campoNombre, e.target.value)}
                  className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Cantidad"
                    aria-label={`Cantidad del material ${index + 1}`}
                    value={material.cantidad}
                    onChange={(e) => actualizarMaterial(index, 'cantidad', parseFloat(e.target.value) || 0)}
                    className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-20"
                  />
                  <select
                    value={material.unidad}
                    aria-label={`Unidad del material ${index + 1}`}
                    onChange={(e) => actualizarMaterial(index, 'unidad', e.target.value)}
                    className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {UNIDADES_MATERIAL.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="number"
                  placeholder="Costo unitario"
                  aria-label={`Costo unitario del material ${index + 1}`}
                  value={material.costo}
                  onChange={(e) => actualizarMaterial(index, 'costo', parseFloat(e.target.value) || 0)}
                  className="px-3 py-2 border border-secondary-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    ${subtotalMaterial(material).toLocaleString('es-CL')}
                  </span>
                  <button
                    type="button"
                    onClick={() => eliminarMaterial(index)}
                    aria-label={`Eliminar material ${index + 1}`}
                    className="text-error-600 hover:text-error-800 p-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Total */}
          <div className="flex justify-between items-center pt-3 border-t border-secondary-200">
            <span className="text-sm font-medium text-secondary-700">Total materiales:</span>
            <span className="text-lg font-bold text-primary-600">
              ${totalMateriales(materiales).toLocaleString('es-CL')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
