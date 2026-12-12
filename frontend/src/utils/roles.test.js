import { describe, it, expect } from 'vitest';
import {
  esSuperAdmin, puedeAdministrar, puedeGestionarPlantas, puedeGestionarUsuarios,
  tieneAlgunRol, puedeVerPlanta, obtenerRolesAsignables, ROLES,
  puedeCotizar, puedeVerCotizaciones, veCotizacionesSoloLectura,
} from './roles';

const u = (rol, id = 1) => ({ id, rol });

describe('roles', () => {
  it('superadmin tiene acceso total', () => {
    expect(esSuperAdmin(u('superadmin'))).toBe(true);
    expect(puedeAdministrar(u('superadmin'))).toBe(true);
    expect(puedeGestionarUsuarios(u('superadmin'))).toBe(true);
  });

  it('solo superadmin gestiona usuarios', () => {
    expect(puedeGestionarUsuarios(u('admin'))).toBe(false);
    expect(puedeGestionarUsuarios(u('tecnico'))).toBe(false);
  });

  it('cliente no gestiona plantas ni administra', () => {
    expect(puedeGestionarPlantas(u('cliente'))).toBe(false);
    expect(puedeAdministrar(u('cliente'))).toBe(false);
  });

  it('tieneAlgunRol maneja usuario nulo', () => {
    expect(tieneAlgunRol(null, ['admin'])).toBeFalsy();
    expect(tieneAlgunRol(u('tecnico'), ['admin', 'tecnico'])).toBe(true);
  });

  it('puedeVerPlanta respeta la asignación', () => {
    const planta = { tecnicoId: 5, clienteId: 9 };
    expect(puedeVerPlanta(u('superadmin'), planta)).toBe(true);
    expect(puedeVerPlanta(u('tecnico', 5), planta)).toBe(true);
    expect(puedeVerPlanta(u('tecnico', 6), planta)).toBe(false);
    expect(puedeVerPlanta(u('cliente', 9), planta)).toBe(true);
    expect(puedeVerPlanta(u('cliente', 1), planta)).toBe(false);
  });

  it('admin no puede asignar el rol admin', () => {
    expect(obtenerRolesAsignables(u('admin'))).toEqual([ROLES.TECNICO, ROLES.CLIENTE]);
    expect(obtenerRolesAsignables(u('tecnico'))).toEqual([]);
  });

  it('cotizaciones: el admin cotiza, el técnico solo mira y el cliente ve las suyas', () => {
    expect(puedeCotizar(u('admin'))).toBe(true);
    expect(puedeCotizar(u('tecnico'))).toBe(false);
    expect(veCotizacionesSoloLectura(u('tecnico'))).toBe(true);
    expect(veCotizacionesSoloLectura(u('cliente'))).toBe(false);
    for (const rol of ['superadmin', 'admin', 'tecnico', 'cliente']) expect(puedeVerCotizaciones(u(rol))).toBe(true);
    expect(puedeVerCotizaciones(null)).toBe(false);
  });
});
