import { useState } from 'react';
import { UNIDADES_MATERIAL, crearMaterialVacio, totalMateriales } from '../../domain/trabajos';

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

  const claseCampo = 'input py-2';

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-secondary-700">
        Materiales usados <span className="font-normal text-secondary-500">(opcional)</span>
      </p>

      <div className="rounded-lg border border-secondary-200">
        {materiales.length === 0 ? (
          <p className="px-3.5 py-3 text-sm text-secondary-500">Sin materiales.</p>
        ) : (
          <ul className="divide-y divide-secondary-100">
            {materiales.map((material, index) => (
              <li key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 p-3 sm:grid-cols-[minmax(0,2fr)_5rem_6rem_7rem_auto] sm:items-center">
                <input
                  type="text"
                  placeholder="Material"
                  aria-label={`Nombre del material ${index + 1}`}
                  value={material[campoNombre]}
                  onChange={(e) => actualizarMaterial(index, campoNombre, e.target.value)}
                  className={claseCampo}
                />
                <button
                  type="button"
                  onClick={() => eliminarMaterial(index)}
                  aria-label={`Eliminar material ${index + 1}`}
                  className="p-2 rounded-md text-secondary-500 hover:bg-secondary-100 hover:text-error-700 sm:order-last"
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="col-span-2 grid grid-cols-3 gap-2 sm:contents">
                  <input
                    type="number"
                    placeholder="Cant."
                    aria-label={`Cantidad del material ${index + 1}`}
                    value={material.cantidad}
                    onChange={(e) => actualizarMaterial(index, 'cantidad', parseFloat(e.target.value) || 0)}
                    className={claseCampo}
                  />
                  <select
                    value={material.unidad}
                    aria-label={`Unidad del material ${index + 1}`}
                    onChange={(e) => actualizarMaterial(index, 'unidad', e.target.value)}
                    className={claseCampo}
                  >
                    {UNIDADES_MATERIAL.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Precio unit."
                    aria-label={`Costo unitario del material ${index + 1}`}
                    value={material.costo}
                    onChange={(e) => actualizarMaterial(index, 'costo', parseFloat(e.target.value) || 0)}
                    className={claseCampo}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-secondary-200 bg-secondary-50 px-3.5 py-2.5 rounded-b-lg">
          <button type="button" onClick={agregarMaterial} className="text-sm font-semibold text-primary-700 hover:text-primary-800">
            + Agregar material
          </button>
          {materiales.length > 0 && (
            <span className="text-sm text-secondary-600">
              Total <strong className="ml-1 text-secondary-900">${totalMateriales(materiales).toLocaleString('es-CL')}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
