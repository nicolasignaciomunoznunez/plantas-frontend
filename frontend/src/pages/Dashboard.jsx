import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDashboardStore } from '../stores/dashboardStore';
import { useAuthStore } from '../stores/authStore';
import { esSuperAdmin } from '../utils/roles';
import {
  elementosQueRequierenAtencion,
  mantenimientosAtrasados,
  proximosMantenimientos,
  diasDesde,
} from '../domain/dashboard';

import EncabezadoPagina from '../components/ui/EncabezadoPagina';
import TarjetaEstadistica from '../components/ui/TarjetaEstadistica';
import Alerta from '../components/ui/Alerta';
import GraficosDashboard from '../components/dashboard/GraficosDashboard';
import RequiereAtencion from '../components/dashboard/RequiereAtencion';
import EstadoPlantas from '../components/dashboard/EstadoPlantas';
import ProximosMantenimientos from '../components/dashboard/ProximosMantenimientos';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

function AccesoDenegado() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="card p-6 sm:p-8 text-center max-w-md w-full">
        <h1 className="text-xl font-bold text-secondary-900 mb-2">Esta sección no está disponible</h1>
        <p className="text-secondary-600 mb-6 text-sm">
          Como cliente, puedes revisar y reportar tus incidencias desde su sección.
        </p>
        <Link to="/incidencias" className="btn-primary w-full sm:w-auto">Ir a mis incidencias</Link>
      </div>
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Cargando resumen">
      <div className="space-y-2">
        <div className="h-7 bg-secondary-200 rounded-lg w-40" />
        <div className="h-4 bg-secondary-200 rounded-lg w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="card h-[104px]" />)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <div className="card h-72 xl:col-span-2" />
        <div className="card h-72" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuthStore();
  const { datosCompletos, error, setError, loading, obtenerDashboardCompleto, invalidarCache, fromCache } = useDashboardStore();

  const esCliente = user?.rol === 'cliente';
  const puedeVerDashboard = ['superadmin', 'admin', 'tecnico'].includes(user?.rol);

  useEffect(() => {
    if (esCliente) return;
    obtenerDashboardCompleto().catch((err) => console.error('Error cargando dashboard:', err));
  }, [esCliente, obtenerDashboardCompleto]);

  const resumen = useMemo(() => {
    const metricas = datosCompletos?.metricas || {};
    const incidencias = datosCompletos?.incidenciasRecientes || [];
    const mantenimientos = datosCompletos?.mantenimientosPendientes || [];
    const ahora = new Date();
    const atrasados = mantenimientosAtrasados(mantenimientos, ahora);
    const criticas = metricas.incidencias?.criticas
      ?? incidencias.filter((i) => i.prioridad === 'critica' && i.estado !== 'resuelto').length;

    return {
      pendientes: metricas.incidencias?.pendientes || 0,
      enProgreso: metricas.incidencias?.enProgreso || 0,
      criticas,
      mantenimientosPendientes: metricas.mantenimientos?.pendientes || 0,
      atrasados: atrasados.length,
      diasAtraso: atrasados.reduce((max, m) => Math.max(max, diasDesde(m.fechaProgramada, ahora)), 0),
      totalPlantas: metricas.totalPlantas || datosCompletos?.plantas?.length || 0,
      atencion: elementosQueRequierenAtencion({ incidencias, mantenimientos }, ahora),
      proximos: proximosMantenimientos(mantenimientos, ahora),
      plantas: (datosCompletos?.plantas || []).slice(0, 6),
    };
  }, [datosCompletos]);

  if (esCliente || (!puedeVerDashboard && !authLoading)) return <AccesoDenegado />;
  if (authLoading || (loading && !datosCompletos)) return <Esqueleto />;

  const refrescar = () => {
    invalidarCache();
    obtenerDashboardCompleto();
  };

  const fechaHoy = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const abiertas = resumen.pendientes + resumen.enProgreso;

  return (
    <div className="space-y-5 sm:space-y-6">
      <EncabezadoPagina
        titulo="Resumen"
        descripcion={
          <>
            {fechaHoy.charAt(0).toUpperCase() + fechaHoy.slice(1)}
            {` · ${plural(resumen.totalPlantas, 'planta', 'plantas')}`}
            {fromCache && ' · Datos guardados hace unos minutos'}
          </>
        }
        acciones={
          <>
            <button onClick={refrescar} disabled={loading} className="btn-secondary">
              <svg aria-hidden="true" className={loading ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.6m14.8 2A8 8 0 0 0 4.6 9M4.6 9H9m11 11v-5h-.6m0 0a8 8 0 0 1-15.3-2m15.3 2H15" />
              </svg>
              Actualizar
            </button>
            {esSuperAdmin(user) ? (
              // Solo el superadmin crea plantas: abre el modal de la página de plantas
              <Link to="/plantas" state={{ crearPlanta: true }} className="btn-primary">+ Nueva planta</Link>
            ) : (
              <Link to="/incidencias" state={{ nuevaIncidencia: true }} className="btn-primary">+ Nueva incidencia</Link>
            )}
          </>
        }
      />

      {error && <Alerta tipo="error" titulo="No se pudo cargar el resumen" detalle={error} onCerrar={() => setError(null)} />}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <TarjetaEstadistica
          titulo="Incidencias abiertas"
          valor={abiertas}
          nota={`${resumen.enProgreso} en progreso`}
        />
        <TarjetaEstadistica
          titulo="Críticas abiertas"
          valor={resumen.criticas}
          colorValor={resumen.criticas > 0 ? 'text-error-700' : undefined}
          nota={resumen.criticas > 0 ? 'Atender primero' : 'Ninguna por ahora'}
        />
        <TarjetaEstadistica
          titulo="Mantenimientos pendientes"
          valor={resumen.mantenimientosPendientes}
          nota={`${plural(resumen.proximos.length, 'próximo', 'próximos')} en agenda`}
        />
        <TarjetaEstadistica
          titulo="Mantenimientos atrasados"
          valor={resumen.atrasados}
          colorValor={resumen.atrasados > 0 ? 'text-warning-700' : undefined}
          nota={resumen.atrasados > 0 ? `El más antiguo: ${plural(resumen.diasAtraso, 'día', 'días')}` : 'Al día'}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <div className="xl:col-span-2">
          <RequiereAtencion elementos={resumen.atencion} />
        </div>
        <EstadoPlantas plantas={resumen.plantas} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <div className="xl:col-span-2 min-w-0">
          <GraficosDashboard datosCompletos={datosCompletos} />
        </div>
        <ProximosMantenimientos mantenimientos={resumen.proximos} />
      </div>
    </div>
  );
}
