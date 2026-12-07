import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense } from 'react';
import { useAuthStore } from './stores/authStore';
import { authService } from './services/authService';
import { despertarServidor } from './services/api';
import AvisoServidorLento from './components/common/AvisoServidorLento';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';

// La landing y el login se cargan de inmediato; la plataforma se carga bajo demanda
// para que los visitantes de la landing no descarguen el código de gestión.
const Layout = lazy(() => import('./components/layout/Layout'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const CotizacionPublica = lazy(() => import('./pages/CotizacionPublica'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Plantas = lazy(() => import('./pages/Plantas'));
const PlantaDetalle = lazy(() => import('./pages/PlantaDetalle'));
const Incidencias = lazy(() => import('./pages/Incidencias'));
const Mantenimiento = lazy(() => import('./pages/Mantenimiento'));
const Reportes = lazy(() => import('./pages/Reportes'));
const ProfilePage = lazy(() => import('./pages/Profile'));
const Administracion = lazy(() => import('./pages/Administracion'));
const Cotizaciones = lazy(() => import('./pages/Cotizaciones'));

function CargandoPagina() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
    </div>
  );
}

function App() {
  const { 
    isAuthenticated, 
    login, 
    logout,
    setLoading, 
    isLoading, 
    syncFromCache 
  } = useAuthStore();
  
  const [authChecked, setAuthChecked] = useState(false);

  console.log('🔄 [APP] Render - authChecked:', authChecked, 'isAuthenticated:', isAuthenticated, 'isLoading:', isLoading);

  // Despierta el backend apenas carga la app (incluida la landing),
  // para que el login no espere el arranque en frío del servidor.
  useEffect(() => {
    despertarServidor();
  }, []);

  useEffect(() => {
    console.log('🔄 [APP] useEffect montado - verificando autenticación inicial');
    
    const verifyInitialAuth = async () => {
      try {
        setLoading(true);
        
        // Siempre validar la sesión con el backend al iniciar: lo guardado en
        // localStorage puede estar vencido o revocado.
        console.log('🔐 [APP] Verificando autenticación con backend...');
        const result = await authService.checkAuth({ forzar: true });
        
        if (result.success && result.usuario) {
          console.log('✅ [APP] Usuario autenticado via backend');
          // Conservar el token guardado: login() lo reemplaza por el argumento
          login(result.usuario, useAuthStore.getState().token);
        } else if (result.status === 401 || result.status === 403) {
          console.log('❌ [APP] Sesión inválida o vencida');
          logout();
        } else {
          // Error de red/servidor: no cerrar sesión, usar lo guardado si existe
          console.log('⚠️ [APP] Backend no disponible, usando sesión guardada');
          syncFromCache();
        }
      } catch (error) {
        console.error('❌ [APP] Error en verifyInitialAuth:', error);
      } finally {
        setLoading(false);
        setAuthChecked(true);
        console.log('✅ [APP] Verificación inicial completada');
      }
    };

    if (!authChecked) {
      verifyInitialAuth();
    }
  }, [authChecked, login, logout, setLoading, syncFromCache]);

  if (!authChecked || isLoading) {
    console.log('🔄 [APP] Mostrando loading inicial...');
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-secondary-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
        <p className="text-secondary-600">Verificando sesión...</p>
      </div>
    );
  }

  console.log('✅ [APP] Renderizando aplicación - isAuthenticated:', isAuthenticated);

  return (
    <ErrorBoundary>
    <HashRouter>
      <Suspense fallback={<CargandoPagina />}>
      <Routes>
        {/* ✅ RUTA PÚBLICA PRINCIPAL: Landing Page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* ✅ RUTAS PÚBLICAS: Login y Register */}
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" replace />} />
        <Route path="/olvide-contrasena" element={!isAuthenticated ? <ForgotPassword /> : <Navigate to="/dashboard" replace />} />
        {/* Link del email de restablecimiento: accesible aunque haya sesión abierta */}
        <Route path="/restablecer-contrasena/:token" element={<ResetPassword />} />
        {/* Link del correo de cotización: el cliente aprueba sin iniciar sesión */}
        <Route path="/cotizacion/:token" element={<CotizacionPublica />} />
        
        {/* ✅ RUTAS PROTEGIDAS CON LAYOUT (SIDEBAR) - ESTRUCTURA CORREGIDA */}
        <Route element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          {/* ✅ TODAS las rutas del sidebar aquí */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          <Route path="/plantas" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico']}>
              <Plantas />
            </ProtectedRoute>
          } />
          
          <Route path="/plantas/:id" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico']}>
              <PlantaDetalle />
            </ProtectedRoute>
          } />
          
          <Route path="/incidencias" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico', 'cliente']}>
              <Incidencias />
            </ProtectedRoute>
          } />
          
          <Route path="/mantenimientos" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico']}>
              <Mantenimiento />
            </ProtectedRoute>
          } />
          
          <Route path="/reportes" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico']}>
              <Reportes />
            </ProtectedRoute>
          } />
          
          <Route path="/cotizaciones" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'cliente']}>
              <Cotizaciones />
            </ProtectedRoute>
          } />

          <Route path="/perfil" element={
            <ProtectedRoute roles={['superadmin', 'admin', 'tecnico', 'cliente']}>
              <ProfilePage />
            </ProtectedRoute>
          } />

          {/* ✅ RUTA DE ADMINISTRACIÓN TAMBIÉN DENTRO DEL LAYOUT */}
          <Route path="/administracion" element={
            <ProtectedRoute roles={['superadmin', 'admin']}>
              <Administracion />
            </ProtectedRoute>
          } />
        </Route>

        {/* Ruta desconocida: página 404 con enlace de vuelta */}
        <Route path="*" element={<NotFound isAuthenticated={isAuthenticated} />} />
      </Routes>
      </Suspense>
      <AvisoServidorLento />
    </HashRouter>
    </ErrorBoundary>
  );
}

export default App;