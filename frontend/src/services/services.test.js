import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiMock, respuesta, resetApiMock } from '../test/mockApi';

vi.mock('./api', async () => ({ api: (await import('../test/mockApi')).apiMock }));

const { plantasService } = await import('./plantasService');
const { incidenciasService } = await import('./incidenciasService');
const { mantenimientoService } = await import('./mantenimientoService');
const { reportesService } = await import('./reportesService');
const { dashboardService } = await import('./dashboardService');
const { datosPlantaService } = await import('./datosPlantaService');

beforeEach(resetApiMock);

describe('plantasService', () => {
  it('lista plantas con paginación', async () => {
    respuesta.data = { plantas: [{ id: 1 }] };
    const r = await plantasService.obtenerPlantas(20, 2);
    expect(apiMock.get).toHaveBeenCalledWith('/plantas?limite=20&pagina=2');
    expect(r.plantas).toHaveLength(1);
  });

  it('valida el id antes de llamar a la API', async () => {
    await expect(plantasService.obtenerPlanta()).rejects.toThrow('ID de planta');
    await expect(plantasService.actualizarPlanta(null, {})).rejects.toThrow();
    await expect(plantasService.eliminarPlanta(undefined)).rejects.toThrow();
    expect(apiMock.get).not.toHaveBeenCalled();
    expect(apiMock.put).not.toHaveBeenCalled();
    expect(apiMock.delete).not.toHaveBeenCalled();
  });

  it('CRUD usa los endpoints correctos', async () => {
    await plantasService.crearPlanta({ nombre: 'P' });
    expect(apiMock.post).toHaveBeenCalledWith('/plantas', { nombre: 'P' });
    await plantasService.actualizarPlanta(3, { nombre: 'Q' });
    expect(apiMock.put).toHaveBeenCalledWith('/plantas/3', { nombre: 'Q' });
    await plantasService.eliminarPlanta(3);
    expect(apiMock.delete).toHaveBeenCalledWith('/plantas/3');
  });

  it('asigna técnicos y exige parámetros', async () => {
    await plantasService.asignarMultiplesTecnicos(4, [1, 2]);
    expect(apiMock.post).toHaveBeenCalledWith('/plantas/4/asignar-tecnicos', { tecnicosIds: [1, 2] });
    await expect(plantasService.asignarMultiplesTecnicos(4)).rejects.toThrow();
  });
});

describe('incidenciasService', () => {
  it('cambia estado con PATCH', async () => {
    await incidenciasService.cambiarEstadoIncidencia(7, 'en_progreso');
    expect(apiMock.patch).toHaveBeenCalledWith('/incidencias/7/estado', { estado: 'en_progreso' });
  });

  it('completa con PUT', async () => {
    await incidenciasService.completarIncidencia(7, { resumenTrabajo: 'ok' });
    expect(apiMock.put).toHaveBeenCalledWith('/incidencias/7/completar', { resumenTrabajo: 'ok' });
  });

  it('sube fotos como FormData con tipo', async () => {
    const f1 = new File(['a'], 'a.jpg', { type: 'image/jpeg' });
    const f2 = new File(['b'], 'b.jpg', { type: 'image/jpeg' });
    await incidenciasService.subirFotos(7, [f1, f2], 'antes');
    const [url, body] = apiMock.post.mock.calls[0];
    expect(url).toBe('/incidencias/7/fotos');
    expect(body).toBeInstanceOf(FormData);
    expect(body.get('tipo')).toBe('antes');
    expect(body.getAll('fotos')).toHaveLength(2);
  });

  it('pide el PDF como blob', async () => {
    await incidenciasService.generarReportePDF(7);
    expect(apiMock.get).toHaveBeenCalledWith('/incidencias/7/reporte-pdf', expect.objectContaining({ responseType: 'blob' }));
  });
});

describe('mantenimientoService', () => {
  it('crea con FormData usando multipart y con objeto sin config', async () => {
    const fd = new FormData();
    await mantenimientoService.crearMantenimiento(fd);
    expect(apiMock.post.mock.calls[0][2].headers['Content-Type']).toBe('multipart/form-data');
    await mantenimientoService.crearMantenimiento({ plantId: 1 });
    expect(apiMock.post.mock.calls[1]).toEqual(['/mantenimientos', { plantId: 1 }, {}]);
  });

  it('inicia y completa', async () => {
    await mantenimientoService.iniciarMantenimiento(5);
    expect(apiMock.post).toHaveBeenCalledWith('/mantenimientos/5/iniciar');
    await mantenimientoService.completarMantenimiento(5, { x: 1 });
    expect(apiMock.post).toHaveBeenCalledWith('/mantenimientos/5/completar', { x: 1 });
  });

  it('sube fotos aceptando File u objetos { file }', async () => {
    const f = new File(['a'], 'a.jpg');
    await mantenimientoService.subirFotosMantenimiento(5, [f, { file: f }], 'despues');
    expect(apiMock.post.mock.calls[0][1].getAll('fotos')).toHaveLength(2);
  });

  it('rechaza subir fotos si ningún archivo es válido', async () => {
    await expect(mantenimientoService.subirFotosMantenimiento(5, [{ nombre: 'x' }], 'antes'))
      .rejects.toThrow('No hay archivos válidos');
    expect(apiMock.post).not.toHaveBeenCalled();
  });

  it('checklist: agregar y actualizar usan los endpoints del backend', async () => {
    await mantenimientoService.agregarItemChecklist(5, 'Revisar bomba');
    expect(apiMock.post).toHaveBeenCalledWith('/mantenimientos/5/checklist', { item: 'Revisar bomba' });
    await mantenimientoService.actualizarItemChecklist(9, { completado: true });
    expect(apiMock.put).toHaveBeenCalledWith('/mantenimientos/checklist/9', { completado: true });
  });
});

describe('reportesService, dashboardService, datosPlantaService', () => {
  it('reportes', async () => {
    await reportesService.obtenerReportes();
    expect(apiMock.get).toHaveBeenCalledWith('/reportes?limite=50&pagina=1');
    await reportesService.descargarReporte(3);
    expect(apiMock.get).toHaveBeenCalledWith('/reportes/descargar/3', { responseType: 'blob' });
  });

  it('dashboard', async () => {
    await dashboardService.obtenerDashboardCompleto();
    expect(apiMock.get).toHaveBeenCalledWith('/dashboard/completo');
  });

  it('datos de planta por rango de fechas', async () => {
    await datosPlantaService.obtenerDatosRangoFechas(2, '2026-01-01', '2026-01-31');
    expect(apiMock.get).toHaveBeenCalledWith('/datos-planta/planta/2/rango?fechaInicio=2026-01-01&fechaFin=2026-01-31');
  });
});
