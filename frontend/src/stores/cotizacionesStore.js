// stores/cotizacionesStore.js
import { create } from 'zustand';
import { cotizacionesService } from '../services/cotizacionesService';

const mensajeError = (error, porDefecto) => error.response?.data?.message || porDefecto;

export const useCotizacionesStore = create((set, get) => ({
  cotizaciones: [],
  solicitudes: [],
  loading: false,
  error: null,

  obtenerCotizaciones: async (filtros = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await cotizacionesService.obtenerCotizaciones(filtros);
      set({ cotizaciones: response.cotizaciones || [], loading: false });
      return response;
    } catch (error) {
      set({ error: mensajeError(error, 'Error al obtener cotizaciones'), loading: false });
      throw error;
    }
  },

  // Reemplaza (o agrega) una cotización en la lista tras una acción
  _actualizarEnLista: (cotizacion) => {
    if (!cotizacion) return;
    const existe = get().cotizaciones.some((c) => c.id === cotizacion.id);
    set((state) => ({
      cotizaciones: existe
        ? state.cotizaciones.map((c) => (c.id === cotizacion.id ? cotizacion : c))
        : [cotizacion, ...state.cotizaciones]
    }));
  },

  crearCotizacion: async (datos) => {
    const response = await cotizacionesService.crearCotizacion(datos);
    get()._actualizarEnLista(response.cotizacion);
    return response;
  },

  actualizarCotizacion: async (id, datos) => {
    const response = await cotizacionesService.actualizarCotizacion(id, datos);
    get()._actualizarEnLista(response.cotizacion);
    return response;
  },

  enviarCotizacion: async (id) => {
    const response = await cotizacionesService.enviarCotizacion(id);
    get()._actualizarEnLista(response.cotizacion);
    return response;
  },

  aprobarCotizacion: async (id) => {
    const response = await cotizacionesService.aprobarCotizacion(id);
    get()._actualizarEnLista(response.cotizacion);
    return response;
  },

  rechazarCotizacion: async (id, motivo) => {
    const response = await cotizacionesService.rechazarCotizacion(id, motivo);
    get()._actualizarEnLista(response.cotizacion);
    return response;
  },

  eliminarCotizacion: async (id) => {
    const response = await cotizacionesService.eliminarCotizacion(id);
    set((state) => ({ cotizaciones: state.cotizaciones.filter((c) => c.id !== id) }));
    return response;
  },

  descargarPdf: (cotizacion) => cotizacionesService.descargarPdf(cotizacion),

  // Solicitudes de cotización (cliente: las suyas; admin: las de sus plantas)
  obtenerSolicitudes: async () => {
    const response = await cotizacionesService.obtenerSolicitudes();
    set({ solicitudes: response.solicitudes || [] });
    return response;
  },

  crearSolicitud: async (datos) => {
    const response = await cotizacionesService.crearSolicitud(datos);
    set((state) => ({ solicitudes: [response.solicitud, ...state.solicitudes] }));
    return response;
  },

  descartarSolicitud: async (id, motivo) => {
    const response = await cotizacionesService.descartarSolicitud(id, motivo);
    set((state) => ({ solicitudes: state.solicitudes.map((s) => (s.id === id ? response.solicitud : s)) }));
    return response;
  }
}));
