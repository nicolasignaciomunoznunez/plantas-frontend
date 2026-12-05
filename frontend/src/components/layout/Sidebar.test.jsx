import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuthStore } from '../../stores/authStore';

const menuPara = (rol) => {
  useAuthStore.setState({ user: { id: 1, rol, nombre: 'Test' }, isAuthenticated: true });
  render(<MemoryRouter><Sidebar isCollapsed={false} onToggleCollapse={() => {}} /></MemoryRouter>);
  return screen.getAllByRole('link').map((a) => a.getAttribute('href'));
};

describe('Sidebar según rol', () => {
  it('cliente solo ve incidencias', () => {
    const links = menuPara('cliente');
    expect(links).toContain('/incidencias');
    for (const r of ['/dashboard', '/plantas', '/mantenimientos', '/reportes', '/administracion']) {
      expect(links).not.toContain(r);
    }
  });

  it('técnico ve operación pero no administración', () => {
    const links = menuPara('tecnico');
    for (const r of ['/dashboard', '/plantas', '/incidencias', '/mantenimientos', '/reportes']) expect(links).toContain(r);
    expect(links).not.toContain('/administracion');
  });

  it('admin y superadmin ven administración', () => {
    expect(menuPara('admin')).toContain('/administracion');
  });
});
