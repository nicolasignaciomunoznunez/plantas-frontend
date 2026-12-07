import { useState, useEffect, useRef } from 'react';
import { usePlantasStore } from '../stores/plantasStore';

/**
 * Carga las plantas que el usuario puede elegir en un formulario:
 * - cliente: solo sus plantas asignadas.
 * - superadmin/admin/tecnico: todas las plantas (hasta 100).
 *
 * `onPlantaUnica(planta)` se llama cuando un cliente tiene exactamente una planta,
 * para que el formulario pueda preseleccionarla.
 */
export function usePlantasPermitidas({ activo, user, onPlantaUnica }) {
  const { plantas, obtenerPlantas, obtenerPlantasPorCliente } = usePlantasStore();
  const [plantasPermitidas, setPlantasPermitidas] = useState([]);
  const [cargandoPlantas, setCargandoPlantas] = useState(false);

  // Valores que se leen dentro del efecto sin que su cambio dispare una nueva carga
  const plantasRef = useRef(plantas);
  const onPlantaUnicaRef = useRef(onPlantaUnica);
  useEffect(() => {
    plantasRef.current = plantas;
    onPlantaUnicaRef.current = onPlantaUnica;
  });

  useEffect(() => {
    const cargarPlantasPermitidas = async () => {
      if (!activo || !user) return;

      setCargandoPlantas(true);
      try {
        if (user.rol === 'cliente') {
          const plantasCliente = await obtenerPlantasPorCliente(user.id);
          setPlantasPermitidas(plantasCliente || []);

          if (plantasCliente && plantasCliente.length === 1) {
            onPlantaUnicaRef.current?.(plantasCliente[0]);
          }
        } else {
          const resultado = await obtenerPlantas(100);

          if (resultado && resultado.plantas) {
            setPlantasPermitidas(resultado.plantas);
          } else {
            // Respaldo: usar lo que ya esté en el store
            setTimeout(() => setPlantasPermitidas(plantasRef.current), 100);
          }
        }
      } catch (error) {
        console.error('❌ Error cargando plantas:', error);
        setPlantasPermitidas([]);
      } finally {
        setCargandoPlantas(false);
      }
    };

    cargarPlantasPermitidas();
  }, [activo, user, obtenerPlantas, obtenerPlantasPorCliente]);

  // Mantener sincronizado con el store cuando otras vistas recargan las plantas
  useEffect(() => {
    if (user?.rol !== 'cliente' && plantas.length > 0 && activo) {
      setPlantasPermitidas(plantas);
    }
  }, [plantas, user, activo]);

  return { plantasPermitidas, cargandoPlantas };
}
