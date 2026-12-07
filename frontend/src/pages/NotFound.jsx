import { Link } from 'react-router-dom';

export default function NotFound({ isAuthenticated }) {
  const destino = isAuthenticated ? '/dashboard' : '/';
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-secondary-50 px-6 text-center">
      <p className="text-6xl font-heading font-bold text-primary-600">404</p>
      <h1 className="mt-4 text-2xl font-heading font-semibold text-secondary-900">Página no encontrada</h1>
      <p className="mt-2 text-secondary-600">El enlace que seguiste no existe o fue movido.</p>
      <Link
        to={destino}
        className="mt-6 inline-flex items-center rounded-lg bg-primary-600 px-5 py-2.5 text-white font-medium hover:bg-primary-700 transition-colors"
      >
        {isAuthenticated ? 'Ir al panel' : 'Volver al inicio'}
      </Link>
    </main>
  );
}
