import { Component } from 'react';
import { reportarError } from '../services/monitoreo';

// Evita la pantalla en blanco si un componente falla al renderizar.
// También cubre el caso de un deploy nuevo: si un chunk lazy ya no existe
// en el servidor, recargar la página trae la versión actual.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Se envía a Sentry solo si VITE_SENTRY_DSN está configurado
    reportarError(error, { componentStack: info?.componentStack });
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info?.componentStack);
    }
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen bg-secondary-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md shadow-sm border border-secondary-100">
          <h2 className="text-2xl font-bold text-secondary-900 mb-2">Algo salió mal</h2>
          <p className="text-secondary-600 mb-6">
            Ocurrió un error inesperado. Recarga la página para continuar.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary-500 text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Recargar
          </button>
        </div>
      </div>
    );
  }
}
