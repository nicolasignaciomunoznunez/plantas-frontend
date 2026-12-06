import { Link } from 'react-router-dom';
import LayoutAuth from './LayoutAuth';
import TarjetaAuth from './TarjetaAuth';
import CampoAuth from './CampoAuth';
import BotonEnviarAuth from './BotonEnviarAuth';

const PUNTOS = ['Gestión centralizada', 'Reportes en tiempo real', 'Soporte técnico 24/7'];

// Primer paso del registro: datos de la cuenta
export default function FormularioRegistro({ formData, onCambiarCampo, onRegistrar, error, cargando }) {
  const handleChange = (e) => onCambiarCampo(e.target.name, e.target.value);
  const handleSubmit = (e) => {
    e.preventDefault();
    onRegistrar();
  };

  return (
    <LayoutAuth subtituloMarca="Únete a nuestro sistema" puntos={PUNTOS} subtituloMovil="Crear Cuenta">
      <TarjetaAuth
        titulo="Crear Cuenta"
        subtitulo="Únete a nuestro sistema de gestión"
        error={error}
        pie={
          <p className="text-secondary-600">
            ¿Ya tienes una cuenta?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500 transition-colors inline-flex items-center group"
            >
              Inicia sesión aquí
              <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </p>
        }
      >
        <form className="space-y-6" onSubmit={handleSubmit}>
          <CampoAuth
            id="nombre"
            etiqueta="Nombre Completo"
            icono="usuario"
            type="text"
            autoComplete="name"
            required
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Tu nombre completo"
          />

          <CampoAuth
            id="email"
            etiqueta="Correo Electrónico"
            icono="email"
            type="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="tu@empresa.com"
          />

          <div className="space-y-2">
            <label htmlFor="rol" className="block text-sm font-medium text-secondary-700">
              Tipo de Usuario
            </label>
            <div className="relative">
              <select
                id="rol"
                name="rol"
                value={formData.rol}
                onChange={handleChange}
                className="block w-full px-4 py-3 border border-secondary-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 appearance-none bg-white"
              >
                <option value="cliente">Cliente</option>
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-secondary-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          <CampoAuth
            id="password"
            etiqueta="Contraseña"
            icono="candado"
            type="password"
            autoComplete="new-password"
            required
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
          />

          <CampoAuth
            id="confirmPassword"
            etiqueta="Confirmar Contraseña"
            icono="candado"
            type="password"
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
          />

          <BotonEnviarAuth cargando={cargando} texto="Crear Cuenta" textoCargando="Creando cuenta..." />
        </form>
      </TarjetaAuth>

      {/* Footer */}
      <div className="mt-8 text-center animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <p className="text-xs text-secondary-500">
          © 2025 InfraExpert. Sistema de Gestión de Mantenimiento Industrial para Plantas de Agua Potable.
        </p>
      </div>
    </LayoutAuth>
  );
}
