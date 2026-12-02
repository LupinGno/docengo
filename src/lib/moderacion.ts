// T-18 / RF-43 y RF-45: moderación y roles. Responsable: Carlos.
// Lógica pura: no depende de React ni de Firebase, por eso es fácil de probar.
// firestore.rules ya exige esAdmin() para cambiar roles, ocultar mensajes y resolver reportes.
import type { Reporte } from '../types/modelos';

/** Solo un admin ve la pantalla de Administración. V(G) = 1. */
export const puedeModerar = (rol?: string) => rol === 'admin';

/**
 * Quita lo que un admin ocultó (RF-45). Lo que no tiene el campo `oculto` se ve.
 * Acepta cualquier lista (alertas, lugares, hospedajes, mensajes) aunque su tipo no declare `oculto`.
 * Caja blanca: 1 decisión compuesta (&&) → V(G) = 2.
 */
export function soloVisibles<T extends object>(lista: T[]): T[] {
  return lista.filter((x) => !('oculto' in x && x.oculto === true));
}

/**
 * Solo un admin cambia roles, y nunca el suyo (así siempre queda al menos un admin).
 * Caja blanca: 1 if → V(G) = 2.
 */
export function puedeCambiarRol(actor: { uid: string; rol: string }, objetivoUid: string): boolean {
  if (actor.rol !== 'admin') return false;
  return actor.uid !== objetivoUid;
}

/** Reportes que falta revisar, del más reciente al más antiguo. V(G) = 1. */
export const reportesPendientes = (reportes: Reporte[]) =>
  reportes.filter((r) => r.estado === 'pendiente').sort((a, b) => b.fecha - a.fecha);

/** Ids de los reportes pendientes del mismo mensaje: al ocultarlo se resuelven todos. V(G) = 1. */
export const reportesDelMismoContenido = (reportes: Reporte[], contenidoId: string) =>
  reportesPendientes(reportes)
    .filter((r) => r.contenidoId === contenidoId)
    .map((r) => r.id);
