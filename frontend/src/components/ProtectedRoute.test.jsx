import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuthStore } from '../stores/authStore';

function renderEn(ruta, roles) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/login" element={<p>pantalla login</p>} />
        <Route path="/privada" element={
          <ProtectedRoute roles={roles}><p>contenido privado</p></ProtectedRoute>
        } />
      </Routes>
    </MemoryRouter>
  );
}

const sesion = (rol) => useAuthStore.setState({
  user: rol ? { id: 1, rol } : null,
  isAuthenticated: !!rol,
  isLoading: false,
});

describe('ProtectedRoute', () => {
  beforeEach(() => sesion(null));

  it('sin sesión redirige a /login', () => {
    renderEn('/privada', ['admin']);
    expect(screen.getByText('pantalla login')).toBeInTheDocument();
  });

  it('con el rol requerido muestra el contenido', () => {
    sesion('tecnico');
    renderEn('/privada', ['admin', 'tecnico']);
    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });

  it('sin el rol requerido muestra acceso denegado', () => {
    sesion('cliente');
    renderEn('/privada', ['admin']);
    expect(screen.getByText('Acceso Denegado')).toBeInTheDocument();
    expect(screen.queryByText('contenido privado')).not.toBeInTheDocument();
  });

  it('superadmin entra aunque no esté en la lista', () => {
    sesion('superadmin');
    renderEn('/privada', ['tecnico']);
    expect(screen.getByText('contenido privado')).toBeInTheDocument();
  });
});
