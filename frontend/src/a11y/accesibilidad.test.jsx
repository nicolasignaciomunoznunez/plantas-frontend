import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axe from 'axe-core';
import { apiMock } from '../test/mockApi';

// Auditoría automática de accesibilidad (WCAG 2.1 A y AA) con axe-core sobre las
// pantallas principales, usando datos de prueba (el backend no se llama).
vi.mock('../services/api', () => ({ api: apiMock, default: apiMock }));

globalThis.IntersectionObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const ITEM = {
  id: 1, nombre: 'Planta Norte', titulo: 'Falla bomba', item: 'Revisar presión',
  descripcion: 'La bomba falla seguido', estado: 'pendiente', tipo: 'preventivo', prioridad: 'alta',
  plantId: 1, plantaNombre: 'Planta Norte', ubicacion: 'Av. Uno 123', email: 'ana@infra.cl',
  rol: 'tecnico', fechaReporte: '2026-11-01', fechaProgramada: '2026-12-10', createdAt: '2026-11-01',
  periodo: 'mensual', clienteId: 1, verificado: true,
};
const respuesta = () => ({
  success: true, data: [ITEM], plantas: [ITEM], incidencias: [ITEM], mantenimientos: [ITEM],
  reportes: [ITEM], usuarios: [ITEM], tecnicos: [ITEM], clientes: [ITEM], checklist: [ITEM],
  estadisticas: {}, metricas: {}, total: 1, paginacion: { total: 1, pagina: 1, totalPaginas: 1 },
});

const { useAuthStore } = await import('../stores/authStore');

const PANTALLAS = {
  'Landing': () => import('../pages/LandingPage'),
  'Login': () => import('../pages/Login'),
  'Registro': () => import('../pages/Register'),
  'Infraestructura': () => import('../pages/Plantas'),
  'Incidencias': () => import('../pages/Incidencias'),
  'Mantenimiento': () => import('../pages/Mantenimiento'),
  'Reportes': () => import('../pages/Reportes'),
  'Administración': () => import('../pages/Administracion'),
  'Cotizaciones': () => import('../pages/Cotizaciones'),
  'Recuperar contraseña': () => import('../pages/ForgotPassword'),
  'Restablecer contraseña': () => import('../pages/ResetPassword'),
  'Layout (menú y encabezado)': () => import('../components/layout/Layout'),
  'Modal de incidencia': () => import('../components/incidencias/ModalIncidencia'),
  'Modal de infraestructura': () => import('../components/plantas/ModalPlanta'),
  'Modal de reporte': () => import('../components/reportes/ModalReporte'),
  'Modal de mantenimiento': () => import('../components/mantenimiento/ModalMantenimiento'),
  'Modal de cotización': () => import('../components/cotizaciones/ModalCotizacion'),
};

const OPCIONES_AXE = {
  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  // jsdom no calcula estilos reales: el contraste se revisó a mano en el tema
  rules: { 'color-contrast': { enabled: false } },
};

const resumir = (violaciones) => violaciones
  .map((v) => `${v.id} (${v.help}): ${v.nodes.map((n) => n.html.slice(0, 120)).join(' | ')}`)
  .join('\n');

beforeEach(() => {
  for (const m of ['get', 'post', 'put', 'patch', 'delete']) {
    apiMock[m].mockImplementation(async () => ({ data: respuesta() }));
  }
  useAuthStore.setState({
    user: { id: 1, rol: 'superadmin', nombre: 'Ana', email: 'ana@infra.cl' },
    isAuthenticated: true,
  });
});

describe('Accesibilidad (axe, WCAG 2.1 AA)', () => {
  for (const [nombre, cargar] of Object.entries(PANTALLAS)) {
    it(`${nombre} no tiene problemas detectables`, async () => {
      const { default: Componente } = await cargar();
      const { container } = render(
        <MemoryRouter>
          <Routes>
            <Route path="*" element={<Componente isOpen onClose={() => {}} plantas={[ITEM]} />} />
          </Routes>
        </MemoryRouter>
      );
      await act(async () => { await new Promise((r) => setTimeout(r, 30)); });

      const { violations } = await axe.run(container, OPCIONES_AXE);
      expect(violations, resumir(violations)).toEqual([]);
    });
  }
});
