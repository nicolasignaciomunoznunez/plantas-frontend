import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { iniciarMonitoreo, identificarUsuario } from './services/monitoreo'
import { useAuthStore } from './stores/authStore'

// Monitoreo de errores: no hace nada si VITE_SENTRY_DSN no está definido
iniciarMonitoreo().then((activo) => {
  if (!activo) return;
  identificarUsuario(useAuthStore.getState().user);
  useAuthStore.subscribe((estado, anterior) => {
    if (estado.user !== anterior.user) identificarUsuario(estado.user);
  });
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
