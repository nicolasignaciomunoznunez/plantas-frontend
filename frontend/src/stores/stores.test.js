import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../services/plantasService', () => ({ plantasService: {
  obtenerPlantas: vi.fn(), crearPlanta: vi.fn(), actualizarPlanta: vi.fn(), eliminarPlanta: vi.fn(), obtenerPlantasCliente: vi.fn(),
}}));
vi.mock('../services/incidenciasService', () => ({ incidenciasService: {
  obtenerIncidencias: vi.fn(), crearIncidencia: vi.fn(), cambiarEstadoIncidencia: vi.fn(), completarIncidencia: vi.fn(), generarReportePDF: vi.fn(),
}}));
vi.mock('../services/mantenimientoService', () => ({ mantenimientoService: {
  obtenerMantenimientos: vi.fn(), iniciarMantenimiento: vi.fn(), crearMantenimiento: vi.fn(),
  obtenerChecklistMantenimiento: vi.fn(), agregarItemChecklist: vi.fn(), actualizarItemChecklist: vi.fn(), eliminarChecklist: vi.fn(),
}}));
vi.mock('../services/reportesService', () => ({ reportesService: { obtenerReportes: vi.fn(), eliminarReporte: vi.fn() }}));
vi.mock('../services/dashboardService', () => ({ dashboardService: { obtenerDashboardCompleto: vi.fn() }}));

const { plantasService } = await import('../services/plantasService');
const { incidenciasService } = await import('../services/incidenciasService');
const { mantenimientoService } = await import('../services/mantenimientoService');
const { reportesService } = await import('../services/reportesService');
const { dashboardService } = await import('../services/dashboardService');
const { usePlantasStore } = await import('./plantasStore');
const { useIncidenciasStore } = await import('./incidenciasStore');
const { useMantenimientoStore } = await import('./mantenimientoStore');
const { useChecklistStore } = await import('./checklistStore');
const { useReportesStore } = await import('./reportesStore');
const { useDashboardStore } = await import('./dashboardStore');

const errorApi = (msg) => Object.assign(new Error(msg), { response: { data: { message: msg } } });

beforeEach(() => {
  vi.clearAllMocks();
  usePlantasStore.setState({ plantas: [], plantaSeleccionada: null, loading: false, error: null, plantasCargadas: false });
  useIncidenciasStore.setState({ incidencias: [], incidenciaSeleccionada: null, loading: false, error: null });
  useMantenimientoStore.setState({ mantenimientos: [], mantenimientoSeleccionado: null, loading: false, error: null, mantenimientosCargados: false });
  useChecklistStore.setState({ checklist: [], loading: false, error: null });
  useReportesStore.setState({ reportes: [], reporteSeleccionado: null, loading: false, error: null, reportesCargados: false });
  useDashboardStore.getState().invalidarCache();
});

describe('plantasStore', () => {
  it('carga plantas una sola vez hasta resetear', async () => {
    plantasService.obtenerPlantas.mockResolvedValue({ plantas: [{ id: 1 }] });
    await usePlantasStore.getState().obtenerPlantas();
    await usePlantasStore.getState().obtenerPlantas();
    expect(plantasService.obtenerPlantas).toHaveBeenCalledTimes(1);
    usePlantasStore.getState().resetearPlantasCargadas();
    await usePlantasStore.getState().obtenerPlantas();
    expect(plantasService.obtenerPlantas).toHaveBeenCalledTimes(2);
    expect(usePlantasStore.getState().plantas).toEqual([{ id: 1 }]);
  });

  it('guarda el mensaje de error del backend', async () => {
    plantasService.obtenerPlantas.mockRejectedValue(errorApi('Sin permisos'));
    await expect(usePlantasStore.getState().obtenerPlantas()).rejects.toThrow();
    expect(usePlantasStore.getState()).toMatchObject({ error: 'Sin permisos', loading: false, plantasCargadas: false });
  });

  it('crear, actualizar y eliminar mantienen la lista sincronizada', async () => {
    const s = usePlantasStore.getState;
    plantasService.crearPlanta.mockResolvedValue({ planta: { id: 1, nombre: 'A' } });
    await s().crearPlanta({ nombre: 'A' });
    usePlantasStore.setState({ plantaSeleccionada: { id: 1, nombre: 'A' } });
    plantasService.actualizarPlanta.mockResolvedValue({ planta: { id: 1, nombre: 'B' } });
    await s().actualizarPlanta(1, { nombre: 'B' });
    expect(s().plantas).toEqual([{ id: 1, nombre: 'B' }]);
    expect(s().plantaSeleccionada.nombre).toBe('B');
    plantasService.eliminarPlanta.mockResolvedValue({ success: true });
    await s().eliminarPlanta(1);
    expect(s().plantas).toEqual([]);
    expect(s().plantaSeleccionada).toBeNull();
  });

  it('plantas por cliente devuelve [] ante error, sin lanzar', async () => {
    plantasService.obtenerPlantasCliente.mockRejectedValue(new Error('caída'));
    await expect(usePlantasStore.getState().obtenerPlantasPorCliente(3)).resolves.toEqual([]);
  });
});

describe('incidenciasStore', () => {
  it('una incidencia nueva queda primera en la lista', async () => {
    useIncidenciasStore.setState({ incidencias: [{ id: 1 }] });
    incidenciasService.crearIncidencia.mockResolvedValue({ incidencia: { id: 2 } });
    await useIncidenciasStore.getState().crearIncidencia({});
    expect(useIncidenciasStore.getState().incidencias.map((i) => i.id)).toEqual([2, 1]);
  });

  it('cambiar estado actualiza solo esa incidencia', async () => {
    useIncidenciasStore.setState({ incidencias: [{ id: 1, estado: 'pendiente' }, { id: 2, estado: 'pendiente' }] });
    incidenciasService.cambiarEstadoIncidencia.mockResolvedValue({ success: true });
    await useIncidenciasStore.getState().cambiarEstadoIncidencia(2, 'en_progreso');
    expect(useIncidenciasStore.getState().incidencias.map((i) => i.estado)).toEqual(['pendiente', 'en_progreso']);
  });

  it('completar marca resuelto y aplica lo que devuelve el backend', async () => {
    useIncidenciasStore.setState({ incidencias: [{ id: 1, estado: 'en_progreso' }] });
    incidenciasService.completarIncidencia.mockResolvedValue({ incidencia: { resumenTrabajo: 'listo' } });
    await useIncidenciasStore.getState().completarIncidencia(1, {});
    expect(useIncidenciasStore.getState().incidencias[0]).toMatchObject({ estado: 'resuelto', resumenTrabajo: 'listo' });
  });

  it('generarReportePDF descarga un archivo', async () => {
    incidenciasService.generarReportePDF.mockResolvedValue(new Blob(['%PDF']));
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const r = await useIncidenciasStore.getState().generarReportePDF(9);
    expect(r.success).toBe(true);
    expect(click).toHaveBeenCalled();
    click.mockRestore();
  });
});

describe('mantenimientoStore', () => {
  it('iniciar pasa el mantenimiento a en_progreso', async () => {
    useMantenimientoStore.setState({ mantenimientos: [{ id: 1, estado: 'pendiente' }], mantenimientoSeleccionado: { id: 1, estado: 'pendiente' } });
    mantenimientoService.iniciarMantenimiento.mockResolvedValue({ success: true });
    await useMantenimientoStore.getState().iniciarMantenimiento(1);
    const s = useMantenimientoStore.getState();
    expect(s.mantenimientos[0].estado).toBe('en_progreso');
    expect(s.mantenimientoSeleccionado.estado).toBe('en_progreso');
  });

  it('no vuelve a pedir la lista si ya está cargada', async () => {
    mantenimientoService.obtenerMantenimientos.mockResolvedValue({ mantenimientos: [] });
    await useMantenimientoStore.getState().obtenerMantenimientos();
    await useMantenimientoStore.getState().obtenerMantenimientos();
    expect(mantenimientoService.obtenerMantenimientos).toHaveBeenCalledTimes(1);
  });
});

describe('checklistStore', () => {
  it('agrega un item enviando el texto al servicio', async () => {
    mantenimientoService.agregarItemChecklist.mockResolvedValue({ item: { id: 10, item: 'Revisar bomba' } });
    await useChecklistStore.getState().crearItemChecklist(5, { item: 'Revisar bomba' });
    expect(mantenimientoService.agregarItemChecklist).toHaveBeenCalledWith(5, 'Revisar bomba');
    expect(useChecklistStore.getState().checklist).toHaveLength(1);
  });

  it('marcar completado usa el id del item, no el del mantenimiento', async () => {
    useChecklistStore.setState({ checklist: [{ id: 10, completado: false }] });
    mantenimientoService.actualizarItemChecklist.mockResolvedValue({ success: true });
    await useChecklistStore.getState().toggleCompletadoItem(5, 10, true);
    expect(mantenimientoService.actualizarItemChecklist).toHaveBeenCalledWith(10, { completado: true });
    expect(useChecklistStore.getState().checklist[0].completado).toBe(true);
  });

  it('eliminar quita el item', async () => {
    useChecklistStore.setState({ checklist: [{ id: 10 }, { id: 11 }] });
    mantenimientoService.eliminarChecklist.mockResolvedValue({});
    await useChecklistStore.getState().eliminarItemChecklist(5, 10);
    expect(useChecklistStore.getState().checklist).toEqual([{ id: 11 }]);
  });
});

describe('reportesStore', () => {
  it('acepta respuesta con { reportes } o arreglo directo', async () => {
    reportesService.obtenerReportes.mockResolvedValueOnce({ reportes: [{ id: 1 }] });
    await useReportesStore.getState().obtenerReportes();
    expect(useReportesStore.getState().reportes).toEqual([{ id: 1 }]);
    reportesService.obtenerReportes.mockResolvedValueOnce([{ id: 2 }]);
    await useReportesStore.getState().obtenerReportes(50, 1, true);
    expect(useReportesStore.getState().reportes).toEqual([{ id: 2 }]);
  });

  it('eliminar quita el reporte', async () => {
    useReportesStore.setState({ reportes: [{ id: 1 }, { id: 2 }] });
    reportesService.eliminarReporte.mockResolvedValue({});
    await useReportesStore.getState().eliminarReporte(1);
    expect(useReportesStore.getState().reportes).toEqual([{ id: 2 }]);
  });
});

describe('dashboardStore', () => {
  it('usa caché de 5 minutos para el dashboard completo', async () => {
    dashboardService.obtenerDashboardCompleto.mockResolvedValue({ total: 3 });
    await useDashboardStore.getState().obtenerDashboardCompleto();
    await useDashboardStore.getState().obtenerDashboardCompleto();
    expect(dashboardService.obtenerDashboardCompleto).toHaveBeenCalledTimes(1);
    expect(useDashboardStore.getState()).toMatchObject({ datosCompletos: { total: 3 }, fromCache: true });
    useDashboardStore.getState().invalidarCache();
    await useDashboardStore.getState().obtenerDashboardCompleto();
    expect(dashboardService.obtenerDashboardCompleto).toHaveBeenCalledTimes(2);
  });
});
