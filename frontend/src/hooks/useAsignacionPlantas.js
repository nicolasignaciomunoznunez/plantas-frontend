import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { plantasService } from '../services/plantasService';
import { authService } from '../services/authService';
import {
  plantasAsignadasAUsuario,
  usuariosDelRol,
  tecnicosConNuevo,
  mensajeErrorAsignacionCliente
} from '../domain/asignaciones';

/**
 * Datos y acciones de la asignación de plantas a técnicos y clientes.
 * `avisar({ tipo, texto })` muestra el resultado al usuario ('exito' o 'error').
 */
export function useAsignacionPlantas({ avisar }) {
  const { user } = useAuthStore();
  const [plantas, setPlantas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [plantasCompletas, setPlantasCompletas] = useState({});
  const [loading, setLoading] = useState(true);
  const [asignando, setAsignando] = useState(false);
  const [filtros, setFiltros] = useState({
    rol: 'tecnico',
    plantaId: '',
    vista: 'por-usuario'
  });

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);

      const plantasResponse = await plantasService.obtenerPlantas(100, 1);
      setPlantas(plantasResponse.plantas || []);

      const usuariosResponse = await authService.obtenerUsuarios();
      setUsuarios(usuariosResponse.usuarios || []);

      // Detalle de cada planta (técnicos y clientes asignados)
      const plantasCompletasData = {};
      for (const planta of plantasResponse.plantas || []) {
        try {
          const plantaCompleta = await plantasService.obtenerPlantaCompleta(planta.id);
          plantasCompletasData[planta.id] = plantaCompleta.planta;
        } catch (error) {
          console.error(`Error cargando planta ${planta.id}:`, error);
          plantasCompletasData[planta.id] = planta;
        }
      }
      setPlantasCompletas(plantasCompletasData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const obtenerPlantasAsignadas = (usuarioId, rol) =>
    plantasAsignadasAUsuario(plantas, plantasCompletas, usuarioId, rol);

  /** Asigna (`asignar = true`) o quita una planta a un usuario y recarga los datos. */
  const asignarPlantaUsuario = async (usuarioId, plantaId, asignar = true) => {
    try {
      setAsignando(true);
      const usuario = usuarios.find(u => u.id === usuarioId);

      if (asignar) {
        if (usuario.rol === 'tecnico') {
          const nuevosTecnicos = tecnicosConNuevo(plantasCompletas[plantaId], usuarioId);
          if (!nuevosTecnicos) {
            avisar({ tipo: 'error', texto: 'Este técnico ya está asignado a esta planta.' });
            return;
          }
          await plantasService.asignarMultiplesTecnicos(plantaId, nuevosTecnicos);
        } else if (usuario.rol === 'cliente') {
          const response = await plantasService.asignarPlantaUsuario({ usuarioId, plantaId, accion: 'asignar' });
          if (!response.success) {
            avisar({ tipo: 'error', texto: mensajeErrorAsignacionCliente(response.message) });
            return;
          }
        }
      } else {
        const response = await plantasService.asignarPlantaUsuario({ usuarioId, plantaId, accion: 'desasignar' });
        if (!response.success) {
          avisar({ tipo: 'error', texto: `No se pudo quitar la asignación: ${response.message}` });
          return;
        }
      }

      await cargarDatos();
      avisar({ tipo: 'exito', texto: 'Asignación actualizada.' });
    } catch (error) {
      if (import.meta.env.DEV) console.error('Error asignando planta:', error);
      avisar({ tipo: 'error', texto: 'El servidor no pudo procesar la asignación. Intenta de nuevo.' });
    } finally {
      setAsignando(false);
    }
  };

  return {
    plantas,
    usuarios,
    plantasCompletas,
    usuariosFiltrados: usuariosDelRol(usuarios, filtros.rol, user.id),
    loading,
    asignando,
    filtros,
    setFiltros,
    cargarDatos,
    asignarPlantaUsuario,
    obtenerPlantasAsignadas
  };
}
