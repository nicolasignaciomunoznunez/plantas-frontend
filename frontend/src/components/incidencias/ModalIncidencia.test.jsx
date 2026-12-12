import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../../services/incidenciasService', () => ({ incidenciasService: {
  crearIncidencia: vi.fn(), actualizarIncidencia: vi.fn(), completarIncidencia: vi.fn(),
  subirFotos: vi.fn(), generarReportePDF: vi.fn(),
}}));
vi.mock('../../services/plantasService', () => ({ plantasService: {
  obtenerPlantas: vi.fn(), obtenerPlantasCliente: vi.fn(),
}}));

const { incidenciasService } = await import('../../services/incidenciasService');
const { plantasService } = await import('../../services/plantasService');
const { useAuthStore } = await import('../../stores/authStore');
const { usePlantasStore } = await import('../../stores/plantasStore');
const { useIncidenciasStore } = await import('../../stores/incidenciasStore');
const { default: ModalIncidencia } = await import('./ModalIncidencia');

const PLANTAS = [{ id: 1, nombre: 'Planta Norte' }, { id: 2, nombre: 'Planta Sur' }];

function abrir(props = {}) {
  const onClose = vi.fn();
  const onIncidenciaGuardada = vi.fn();
  const utils = render(
    <ModalIncidencia isOpen onClose={onClose} onIncidenciaGuardada={onIncidenciaGuardada} {...props} />
  );
  return { ...utils, onClose, onIncidenciaGuardada, form: utils.container.querySelector('form') };
}

const escribir = (id, valor) => fireEvent.change(document.getElementById(id), { target: { name: id, value: valor } });

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ user: { id: 7, rol: 'tecnico' }, isAuthenticated: true, isLoading: false });
  usePlantasStore.setState({ plantas: [], plantasCargadas: false, loading: false });
  useIncidenciasStore.setState({ incidencias: [], loading: false, error: null });
  plantasService.obtenerPlantas.mockResolvedValue({ plantas: PLANTAS });
});

describe('ModalIncidencia', () => {
  it('no renderiza nada si está cerrado', () => {
    const { container } = render(<ModalIncidencia isOpen={false} onClose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('carga las plantas disponibles para técnicos', async () => {
    abrir();
    expect(await screen.findByRole('option', { name: /Planta Norte/ })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Planta Sur/ })).toBeInTheDocument();
  });

  it('valida planta, título (5+) y descripción (10+) antes de enviar', async () => {
    const { form } = abrir();
    await screen.findByRole('option', { name: /Planta Norte/ });
    escribir('titulo', 'abc');
    escribir('descripcion', 'corta');
    fireEvent.submit(form);
    expect(await screen.findByText('Selecciona una planta')).toBeInTheDocument();
    expect(screen.getByText('El título debe tener al menos 5 caracteres')).toBeInTheDocument();
    expect(screen.getByText('La descripción debe tener al menos 10 caracteres')).toBeInTheDocument();
    expect(incidenciasService.crearIncidencia).not.toHaveBeenCalled();
  });

  it('crea la incidencia, muestra la confirmación y se cierra sola', async () => {
    incidenciasService.crearIncidencia.mockResolvedValue({ incidencia: { id: 99 } });
    const { form, onClose, onIncidenciaGuardada } = abrir();
    await screen.findByRole('option', { name: /Planta Norte/ });
    escribir('plantId', '2');
    escribir('titulo', 'Bomba con fallas');
    escribir('descripcion', 'La bomba principal se detiene cada hora');
    fireEvent.submit(form);
    expect(await screen.findByText('Incidencia reportada')).toBeInTheDocument();
    expect(incidenciasService.crearIncidencia).toHaveBeenCalledWith({
      plantId: '2', titulo: 'Bomba con fallas', descripcion: 'La bomba principal se detiene cada hora', estado: 'pendiente',
    });
    expect(onIncidenciaGuardada).toHaveBeenCalledWith('Incidencia reportada');
    expect(incidenciasService.subirFotos).not.toHaveBeenCalled();
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 4000 });
  });

  it('muestra el error del backend y no se cierra', async () => {
    incidenciasService.crearIncidencia.mockRejectedValue(new Error('Planta inactiva'));
    const { form, onClose } = abrir({ plantaPreSeleccionada: 1 });
    await screen.findByRole('option', { name: /Planta Norte/ });
    escribir('titulo', 'Bomba con fallas');
    escribir('descripcion', 'La bomba principal se detiene cada hora');
    fireEvent.submit(form);
    expect(await screen.findByText(/Planta inactiva/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('en edición precarga los datos y actualiza', async () => {
    incidenciasService.actualizarIncidencia.mockResolvedValue({ success: true });
    const incidencia = { id: 5, plantId: 1, titulo: 'Fuga de agua', descripcion: 'Fuga en la sala de bombas', estado: 'pendiente' };
    const { form, onClose } = abrir({ incidencia });
    await screen.findByRole('option', { name: /Planta Norte/ });
    expect(document.getElementById('titulo')).toHaveValue('Fuga de agua');
    escribir('titulo', 'Fuga de agua mayor');
    fireEvent.submit(form);
    expect(await screen.findByText('Incidencia actualizada')).toBeInTheDocument();
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 4000 });
    expect(incidenciasService.actualizarIncidencia).toHaveBeenCalledWith(5, expect.objectContaining({ titulo: 'Fuga de agua mayor' }));
  });

  it('al completar exige un resumen de al menos 20 caracteres', async () => {
    const incidencia = { id: 5, plantId: 1, titulo: 'Fuga de agua', descripcion: 'Fuga en la sala de bombas', estado: 'en_progreso' };
    const { form } = abrir({ incidencia, modoCompletar: true });
    await screen.findByRole('heading', { name: 'Completar incidencia' });
    escribir('resumenTrabajo', 'Se cambió');
    fireEvent.submit(form);
    expect(await screen.findByText('El resumen debe tener al menos 20 caracteres')).toBeInTheDocument();
    expect(incidenciasService.completarIncidencia).not.toHaveBeenCalled();
  });

  it('cliente con una sola planta la tiene preseleccionada', async () => {
    useAuthStore.setState({ user: { id: 3, rol: 'cliente' } });
    plantasService.obtenerPlantasCliente.mockResolvedValue({ success: true, plantas: [PLANTAS[0]] });
    abrir();
    expect(await screen.findByText(/Esta es tu única infraestructura asignada/)).toBeInTheDocument();
    expect(plantasService.obtenerPlantasCliente).toHaveBeenCalledWith(3);
  });

  it('cliente sin plantas ve el aviso para contactar al administrador', async () => {
    useAuthStore.setState({ user: { id: 3, rol: 'cliente' } });
    plantasService.obtenerPlantasCliente.mockResolvedValue({ success: true, plantas: [] });
    abrir();
    expect(await screen.findByText(/No tienes infraestructuras asignadas/)).toBeInTheDocument();
  });
});
