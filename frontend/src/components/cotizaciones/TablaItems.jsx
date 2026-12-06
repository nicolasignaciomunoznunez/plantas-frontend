import { formatearCLP } from './formato';

// Tabla de ítems con neto, IVA y total (solo lectura)
export default function TablaItems({ cotizacion }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-primary-600 text-white">
            <th className="px-3 py-2 text-left font-semibold rounded-tl-lg">Descripción</th>
            <th className="px-3 py-2 text-right font-semibold">Cant.</th>
            <th className="px-3 py-2 text-left font-semibold">Unidad</th>
            <th className="px-3 py-2 text-right font-semibold">P. unitario</th>
            <th className="px-3 py-2 text-right font-semibold rounded-tr-lg">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {cotizacion.items.map((item, i) => (
            <tr key={item.id ?? i} className={i % 2 ? 'bg-secondary-50' : 'bg-white'}>
              <td className="px-3 py-2">{item.descripcion}</td>
              <td className="px-3 py-2 text-right">{Number(item.cantidad).toLocaleString('es-CL')}</td>
              <td className="px-3 py-2">{item.unidad}</td>
              <td className="px-3 py-2 text-right whitespace-nowrap">{formatearCLP(item.precio_unitario)}</td>
              <td className="px-3 py-2 text-right whitespace-nowrap">{formatearCLP(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
        <div className="flex justify-between"><span className="text-secondary-600">Neto</span><span>{formatearCLP(cotizacion.neto)}</span></div>
        <div className="flex justify-between"><span className="text-secondary-600">IVA ({cotizacion.tasaIva}%)</span><span>{formatearCLP(cotizacion.iva)}</span></div>
        <div className="flex justify-between border-t border-secondary-200 pt-2 text-lg font-bold text-secondary-900">
          <span>Total</span><span>{formatearCLP(cotizacion.total)}</span>
        </div>
      </div>
    </div>
  );
}
