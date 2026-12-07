import axios from 'axios';

// URL dinámica según entorno.
// api.infraexpert.cl todavía no apunta al backend, así que el respaldo es la URL de Render.
export const API_URL = import.meta.env.VITE_API_URL || 'https://plantas-backend-vkyt.onrender.com/api';

// Solo mostrar en desarrollo
if (import.meta.env.DEV) {
  console.log('🎯 [API] URL base configurada:', API_URL);
}

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
});

// Aviso de servidor lento: el backend (Render) puede tardar en despertar.
// Emite 'api:slow' con la cantidad de peticiones que llevan más de SLOW_MS esperando.
const SLOW_MS = 4000;
let peticionesLentas = 0;
const emitirLentas = () => {
  window.dispatchEvent(new CustomEvent('api:slow', { detail: peticionesLentas }));
};
const iniciarAvisoLento = (config) => {
  config.__timerLento = setTimeout(() => {
    config.__esLenta = true;
    peticionesLentas += 1;
    emitirLentas();
  }, SLOW_MS);
};
const terminarAvisoLento = (config) => {
  if (!config) return;
  clearTimeout(config.__timerLento);
  if (config.__esLenta) {
    config.__esLenta = false;
    peticionesLentas = Math.max(0, peticionesLentas - 1);
    emitirLentas();
  }
};

// Despierta el backend sin esperar respuesta (no-cors: no necesita CORS ni token)
export const despertarServidor = () => {
  fetch(`${API_URL}/auth/verificar-autenticacion`, { mode: 'no-cors' }).catch(() => {});
};

// Obtener token de forma segura
const obtenerToken = () => {
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (!authStorage) return null;
    
    const authState = JSON.parse(authStorage);
    return authState?.state?.token || null;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('❌ [API Token Error]', error);
    }
    return null;
  }
};

const RUTAS_AUTH_SIN_REDIRECCION = [
  '/auth/iniciar-sesion',
  '/auth/registrar',
  '/auth/verificar-autenticacion',
  '/auth/verificar-email',
  '/auth/olvide-contraseña',
  '/auth/restablecer-contraseña',
  '/auth/cerrar-sesion',
  '/auth/reenviar-codigo',
  // Página pública de cotización: el cliente no tiene sesión; un 401 ahí no debe llevarlo al login
  '/cotizaciones/publica/',
];

let redirigiendoALogin = false;

// Limpia la sesión del store (no solo localStorage) y lleva al login.
// La app usa HashRouter, así que la ruta es "#/login".
// Import dinámico para evitar la dependencia circular api -> authStore -> authService -> api.
const cerrarSesionLocalYRedirigir = async () => {
  if (redirigiendoALogin) return;
  redirigiendoALogin = true;
  try {
    const { useAuthStore } = await import('../stores/authStore');
    useAuthStore.getState().logout();
  } catch {
    localStorage.removeItem('auth-storage');
  }
  window.location.hash = '#/login';
  redirigiendoALogin = false;
};

// Interceptor de request - VERSIÓN PRODUCCIÓN
api.interceptors.request.use(
  (config) => {
    // Solo logs en desarrollo
    if (import.meta.env.DEV) {
      console.log('🚀 [API Request]', {
        url: config.url,
        method: config.method,
        esFormData: config.data instanceof FormData
      });
    }
    
    // Obtener y agregar token
    const token = obtenerToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // CRÍTICO: Para FormData, dejar que el navegador establezca Content-Type
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    iniciarAvisoLento(config);
    
    return config;
  },
  (error) => {
    if (import.meta.env.DEV) {
      console.error('❌ [API Request Error]', error);
    }
    return Promise.reject(error);
  }
);

// Interceptor de response - VERSIÓN PRODUCCIÓN
api.interceptors.response.use(
  (response) => {
    terminarAvisoLento(response.config);
    // Solo logs en desarrollo
    if (import.meta.env.DEV) {
      console.log('✅ [API Response]', {
        url: response.config.url,
        status: response.status
      });
    }
    return response;
  },
  (error) => {
    terminarAvisoLento(error.config);
    // Solo logs detallados en desarrollo
    if (import.meta.env.DEV) {
      console.error('❌ [API Response Error]', {
        url: error.config?.url,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
    } else {
      // En producción, solo log básico para CORS
      if (error.message?.includes('CORS') || error.message?.includes('Access-Control')) {
        console.error('🚨 Error CORS en producción');
      }
    }
    
    // Manejo de sesión expirada (igual en dev/prod).
    // Se excluyen las rutas de auth: un 401 ahí es una respuesta esperada
    // (credenciales inválidas o visitante sin sesión en la landing).
    const url = error.config?.url || '';
    const esRutaAuth = RUTAS_AUTH_SIN_REDIRECCION.some((ruta) => url.includes(ruta));
    if (error.response?.status === 401 && !esRutaAuth) {
      cerrarSesionLocalYRedirigir();
    }
    
    return Promise.reject(error);
  }
);

// Función para uploads con progreso
export const uploadWithProgress = (url, formData, onProgress) => {
  return api.post(url, formData, {
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
    timeout: 120000, // 2 minutos para uploads
  });
};

// Función de test CORS (solo desarrollo)
export const testCorsConnection = async () => {
  if (!import.meta.env.DEV) return null;
  
  try {
    const response = await fetch(`${API_URL}/incidencias/test/cors`, {
      method: 'GET',
      credentials: 'include',
      headers: { 'Accept': 'application/json' }
    });
    
    console.log('🌐 Test CORS fetch:', {
      ok: response.ok,
      status: response.status
    });
    
    return await response.json();
  } catch (error) {
    console.error('❌ Test CORS error:', error);
    return null;
  }
};