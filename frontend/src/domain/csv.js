// Conversión de filas a CSV (sin APIs del navegador).

/** Convierte un arreglo de objetos con las mismas claves en texto CSV con comillas. */
export function filasACSV(filas) {
  if (filas.length === 0) return '';
  return [
    Object.keys(filas[0]).join(','),
    ...filas.map(fila => Object.values(fila).map(valor =>
      `"${String(valor).replace(/"/g, '""')}"`
    ).join(','))
  ].join('\n');
}
