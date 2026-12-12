// Reglas para asignar infraestructuras a técnicos y clientes (relación muchos-a-muchos).
// Sin React ni APIs del navegador.

/**
 * Plantas asignadas a un usuario. `plantasCompletas` es un mapa id -> planta con
 * `tecnicos` y `clientes`; también se aceptan los campos antiguos `tecnicoId`/`clienteId`.
 */
export function plantasAsignadasAUsuario(plantas, plantasCompletas, usuarioId, rol) {
  return plantas.filter(planta => {
    const plantaCompleta = plantasCompletas[planta.id];
    if (!plantaCompleta) return false;

    if (rol === 'tecnico') {
      return plantaCompleta.tecnicos?.some(t => t.id === usuarioId) || planta.tecnicoId === usuarioId;
    }
    if (rol === 'cliente') {
      return plantaCompleta.clientes?.some(c => c.id === usuarioId) || planta.clienteId === usuarioId;
    }
    return false;
  });
}

/** Plantas que todavía no están en `asignadas`. */
export const plantasDisponiblesPara = (plantas, asignadas) =>
  plantas.filter(planta => !asignadas.some(pa => pa.id === planta.id));

/** Filtra por id de planta; un id vacío devuelve todas. */
export const filtrarPlantasPorId = (plantas, plantaId) =>
  plantas.filter(planta => !plantaId || planta.id === parseInt(plantaId));

/** Usuarios de un rol, sin incluir al usuario con id `excluirId` (el que está usando la app). */
export const usuariosDelRol = (usuarios, rol, excluirId) =>
  usuarios.filter(usuario => usuario.rol === rol && usuario.id !== excluirId);

export const contarPorRol = (usuarios, rol) => usuarios.filter(u => u.rol === rol).length;

/** Ids de técnicos con el técnico agregado, o null si ya estaba asignado. */
export function tecnicosConNuevo(plantaCompleta, tecnicoId) {
  const actuales = plantaCompleta?.tecnicos?.map(t => t.id) || [];
  if (actuales.includes(tecnicoId)) return null;
  return [...actuales, tecnicoId];
}

/** Traduce el mensaje del backend al asignar un cliente a un aviso para el usuario. */
export function mensajeErrorAsignacionCliente(message) {
  if (message.includes('ya tiene una planta asignada')) return 'Este cliente ya tiene una planta asignada.';
  if (message.includes('ya está asignado')) return 'Este cliente ya está en esta planta.';
  return message || 'No se pudo asignar la planta.';
}
