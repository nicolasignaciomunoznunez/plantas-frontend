import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../../services/mantenimientoService', () => ({ mantenimientoService: {
  crearMantenimiento: vi.fn(), actualizarMantenimiento: vi.fn(), completarMantenimiento: vi.fn(),
  subirFotosMantenimiento: vi.fn(), generarReportePDF: vi.fn(),
}}));
vi.mock('../../services/plantasService', () => ({ plantasService: { obtenerPlantas: vi.fn() } }));

const { mantenimientoService } = await import('../../services/mantenimientoService');
const { plantasService } = await import('../../services/plantasService');
const { useAuthStore } = await import('../../stores/authStore');
const { usePlantasStore } = await import('../../stores/plantasStore');
const { useMantenimientoStore } = await import('../../stores/mantenimientoStore');
const { default: ModalMantenimiento } = await import('./ModalMantenimiento');

const escribir = (id, valor) => fireEvent.change(document.getElementById(id), { target: { name: id, value: valor } });
const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function abrir(props = {}) {
  const onClose = vi.fn();
  const onMantenimientoGuardado = vi.fn();
  const utils = render(<ModalMantenimiento isOpen onClose={onClose} onMantenimientoGuardado={onMantenimientoGuardado} {...props} />);
  return { ...utils, onClose, onMantenimientoGuardado, form: utils.container.querySelector('form') };
}

const zonaOriginal = process.env.TZ;
beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { id: 7, rol: 'tecnico' }, isAuthenticated: true, isLoading: false });
  usePlantasStore.setState({ plantas: [], plantasCargadas: false, loading: false });
  useMantenimientoStore.setState({ mantenimientos: [], loading: false, error: null });
  plantasService.obtenerPlantas.mockResolvedValue({ plantas: [{ id: 1, nombre: 'Planta Norte' }] });
});
afterEach(() => { process.env.TZ = zonaOriginal; vi.useRealTimers(); });

describe('ModalMantenimiento', () => {
  it('valida campos obligatorios', async () => {
    const { form } = abrir();
    fireEvent.submit(form);
    expect(await screen.findByText('Selecciona una infraestructura')).toBeInTheDocument();
    expect(screen.getByText('La descripción es requerida')).toBeInTheDocument();
    expect(screen.getByText('La fecha programada es requerida')).toBeInTheDocument();
    expect(mantenimientoService.crearMantenimiento).not.toHaveBeenCalled();
  });

  it('rechaza fechas pasadas', async () => {
    const { form } = abrir();
    escribir('fechaProgramada', '2020-01-01');
    fireEvent.submit(form);
    expect(await screen.findByText('La fecha no puede ser en el pasado')).toBeInTheDocument();
  });

  it('acepta la fecha de hoy en Chile por la noche (zona UTC-3)', async () => {
    // 22:00 en Santiago = 01:00 UTC del día siguiente
    process.env.TZ = 'America/Santiago';
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T01:00:00Z'));
    const { form } = abrir();
    escribir('fechaProgramada', hoyLocal());
    fireEvent.submit(form);
    await screen.findByText('Selecciona una infraestructura');
    expect(screen.queryByText('La fecha no puede ser en el pasado')).not.toBeInTheDocument();
  });

  it('crea el mantenimiento con el usuario actual y se cierra', async () => {
    mantenimientoService.crearMantenimiento.mockResolvedValue({ mantenimiento: { id: 3 } });
    const { form, onClose, onMantenimientoGuardado } = abrir();
    await screen.findByRole('option', { name: /Planta Norte/ });
    escribir('plantId', '1');
    escribir('descripcion', 'Cambio de filtros trimestral');
    escribir('fechaProgramada', '2099-01-15');
    fireEvent.submit(form);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mantenimientoService.crearMantenimiento).toHaveBeenCalledWith(expect.objectContaining({
      plantId: '1', tipo: 'preventivo', descripcion: 'Cambio de filtros trimestral', fechaProgramada: '2099-01-15', userId: 7,
    }));
    expect(onMantenimientoGuardado).toHaveBeenCalled();
  });

  it('muestra el error del backend', async () => {
    mantenimientoService.crearMantenimiento.mockRejectedValue({ response: { data: { message: 'Planta sin técnico' } } });
    const { form, onClose } = abrir({ plantaPreSeleccionada: 1 });
    escribir('descripcion', 'Cambio de filtros trimestral');
    escribir('fechaProgramada', '2099-01-15');
    fireEvent.submit(form);
    expect(await screen.findByText('Planta sin técnico')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
