import { describe, it, expect } from 'vitest';
import { plantasService } from '../services/plantasService';
import { incidenciasService } from '../services/incidenciasService';
import { mantenimientoService } from '../services/mantenimientoService';
import { reportesService } from '../services/reportesService';
import { dashboardService } from '../services/dashboardService';
import { authService } from '../services/authService';
import { cotizacionesService } from '../services/cotizacionesService';

// Cada store solo puede llamar métodos que existan en su servicio.
// Detecta errores como llamar a un método renombrado o inexistente.
const stores = import.meta.glob('./*Store.js', { query: '?raw', import: 'default', eager: true });
const servicios = { plantasService, incidenciasService, mantenimientoService, reportesService, dashboardService, authService, cotizacionesService };

describe('contrato store → servicio', () => {
  for (const [archivo, codigo] of Object.entries(stores)) {
    it(`${archivo} solo llama métodos existentes`, () => {
      const faltantes = [];
      for (const [nombre, servicio] of Object.entries(servicios)) {
        const re = new RegExp(`${nombre}\\.([a-zA-Z]+)\\(`, 'g');
        for (const [, metodo] of codigo.matchAll(re)) {
          if (typeof servicio[metodo] !== 'function') faltantes.push(`${nombre}.${metodo}`);
        }
      }
      expect(faltantes).toEqual([]);
    });
  }
});
