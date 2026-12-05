// Descarga de archivos generados en el navegador (solo web).

/** Descarga un texto CSV con BOM para que Excel respete los acentos. */
export function descargarCSV(csv, nombreArchivo) {
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Fecha de hoy como AAAA-MM-DD para nombres de archivo. */
export const fechaParaArchivo = () => new Date().toISOString().split('T')[0];
