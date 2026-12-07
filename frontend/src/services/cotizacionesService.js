// services/cotizacionesService.js
import { api } from './api';

// Descarga un blob como archivo
export const guardarArchivo = (blob, nombre) => {
  const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nombre;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const cotizacionesService = {
  obtenerCotizaciones: async ({ estado, limite = 100, pagina = 1 } = {}) => {
    const params = new URLSearchParams({ limite, pagina });
    if (estado) params.set('estado', estado);
    const response = await api.get(`/cotizaciones?${params}`);
    return response.data;
  },

  obtenerCotizacion: async (id) => {
    const response = await api.get(`/cotizaciones/${id}`);
    return response.data;
  },

  crearCotizacion: async (datos) => {
    const response = await api.post('/cotizaciones', datos);
    return response.data;
  },

  actualizarCotizacion: async (id, datos) => {
    const response = await api.put(`/cotizaciones/${id}`, datos);
    return response.data;
  },

  enviarCotizacion: async (id) => {
    const response = await api.post(`/cotizaciones/${id}/enviar`);
    return response.data;
  },

  aprobarCotizacion: async (id) => {
    const response = await api.post(`/cotizaciones/${id}/aprobar`);
    return response.data;
  },

  rechazarCotizacion: async (id, motivo) => {
    const response = await api.post(`/cotizaciones/${id}/rechazar`, { motivo });
    return response.data;
  },

  eliminarCotizacion: async (id) => {
    const response = await api.delete(`/cotizaciones/${id}`);
    return response.data;
  },

  descargarPdf: async (cotizacion) => {
    const response = await api.get(`/cotizaciones/${cotizacion.id}/pdf`, { responseType: 'blob' });
    guardarArchivo(response.data, `cotizacion-${cotizacion.numero}.pdf`);
  },

  // ==================== SOLICITUDES DEL CLIENTE ====================
  obtenerSolicitudes: async (estado) => {
    const response = await api.get(`/cotizaciones/solicitudes${estado ? `?estado=${estado}` : ''}`);
    return response.data;
  },

  crearSolicitud: async (datos) => {
    const response = await api.post('/cotizaciones/solicitudes', datos);
    return response.data;
  },

  descartarSolicitud: async (id, motivo) => {
    const response = await api.post(`/cotizaciones/solicitudes/${id}/descartar`, { motivo });
    return response.data;
  },

  // ==================== LINK PÚBLICO (sin login) ====================
  obtenerPublica: async (token) => {
    const response = await api.get(`/cotizaciones/publica/${token}`);
    return response.data;
  },

  aprobarPublica: async (token) => {
    const response = await api.post(`/cotizaciones/publica/${token}/aprobar`);
    return response.data;
  },

  rechazarPublica: async (token, motivo) => {
    const response = await api.post(`/cotizaciones/publica/${token}/rechazar`, { motivo });
    return response.data;
  },

  descargarPdfPublica: async (token, numero) => {
    const response = await api.get(`/cotizaciones/publica/${token}/pdf`, { responseType: 'blob' });
    guardarArchivo(response.data, `cotizacion-${numero}.pdf`);
  }
};
