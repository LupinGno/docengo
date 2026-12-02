// T-09 y T-12 / RF-35 a RF-38: hospedaje. Responsable: Carlos.
// Lógica pura: no depende de React ni de Firebase, por eso es fácil de probar.
// firestore.rules (hospedajeValido) repite estas mismas validaciones.
import type { Coordenada, Hospedaje, Localidad } from '../types/modelos';
import { CENTRO_LOCALIDAD, LOCALIDADES } from './alertas';

export type TipoHospedaje = Hospedaje['tipo'];
export const TIPOS_HOSPEDAJE: TipoHospedaje[] = ['cuarto', 'casa'];
export const NOMBRE_TIPO_HOSPEDAJE: Record<TipoHospedaje, string> = { cuarto: 'Cuarto', casa: 'Casa' };

export const MAX_TITULO = 60;
export const MIN_DESCRIPCION_HOSPEDAJE = 20;
export const MAX_DESCRIPCION_HOSPEDAJE = 500;

// ---------- T-09: lista y filtros (RF-35, RF-37) ----------

export type FiltrosHospedaje = {
  localidad?: string;
  tipo?: string;
  precioMin?: number;
  precioMax?: number;
};

/**
 * Deja solo los hospedajes que cumplen todos los filtros que estén puestos.
 * Caja blanca (función interna del filter): 4 if + 4 && → V(G) = 9.
 * Está cerca del límite de 10: si se agrega otro filtro, hay que dividirla.
 */
export function filtrarHospedajes<T extends { localidad: string; tipo: string; precio: number }>(
  lista: T[],
  f: FiltrosHospedaje,
): T[] {
  return lista.filter((h) => {
    if (f.localidad && h.localidad !== f.localidad) return false;
    if (f.tipo && h.tipo !== f.tipo) return false;
    if (f.precioMin !== undefined && h.precio < f.precioMin) return false;
    if (f.precioMax !== undefined && h.precio > f.precioMax) return false;
    return true;
  });
}

/**
 * Convierte lo que el docente escribió en el campo de precio en un número.
 * Vacío → undefined (sin filtro). Así el 0 sí cuenta como filtro.
 * Caja blanca: 1 decisión → V(G) = 2.
 */
export function precioDeTexto(texto: string): number | undefined {
  const limpio = texto.replace(/\D/g, '');
  return limpio === '' ? undefined : Number(limpio);
}

/** "$2,500 / mes". Sin decisiones → V(G) = 1. */
export const formatearPrecio = (p: number) => `$${p.toLocaleString('es-MX')} / mes`;

// ---------- T-12: publicar y contactar (RF-36, RF-38) ----------

/** Solo los dígitos del teléfono: "445 123-4567" → "4451234567". */
export const soloDigitos = (t: string) => t.replace(/\D/g, '');

export const telefonoValido = (t: string) => soloDigitos(t).length === 10;

/**
 * Enlace que abre el celular: marcador o WhatsApp (con lada de México, 52).
 * Caja blanca: 1 decisión → V(G) = 2.
 */
export function enlaceContacto(telefono: string, medio: 'llamar' | 'whatsapp'): string {
  const d = soloDigitos(telefono);
  if (medio === 'whatsapp') return `https://wa.me/52${d}`;
  return `tel:${d}`;
}

/** Lo que el docente llena en el formulario. */
export type BorradorHospedaje = {
  titulo: string;
  tipo: string;
  localidad: string;
  precio: number; // NaN si el campo está vacío
  descripcion: string;
  contacto: string;
  consentimiento: boolean; // el arrendador aceptó que su teléfono aparezca (SRS 2.5)
};

/**
 * Devuelve el mensaje de error o null si todo está bien.
 * Caja blanca: 7 if → V(G) = 8.
 */
export function validarHospedaje(h: BorradorHospedaje): string | null {
  if (!h.titulo.trim()) return 'Escribe un título.';
  if (!TIPOS_HOSPEDAJE.includes(h.tipo as TipoHospedaje)) return 'Elige cuarto o casa.';
  if (!LOCALIDADES.includes(h.localidad as Localidad)) return 'Elige la localidad.';
  if (!(h.precio > 0)) return 'Escribe un precio mayor a 0.';
  if (h.descripcion.trim().length < MIN_DESCRIPCION_HOSPEDAJE) {
    return `Describe el lugar (mínimo ${MIN_DESCRIPCION_HOSPEDAJE} caracteres).`;
  }
  if (!telefonoValido(h.contacto)) return 'El teléfono debe tener 10 dígitos.';
  if (!h.consentimiento) return 'Confirma que el arrendador aceptó publicar su teléfono.';
  return null;
}

/** Datos que se guardan en Firestore (sin autorId ni fecha, que agrega cada pantalla). */
export type DatosHospedaje = Omit<Hospedaje, 'id' | 'autorId' | 'fecha'>;

/**
 * Arma el documento a guardar. Si el docente no marcó ubicación, se usa el centro
 * de la localidad (la ubicación es opcional).
 * Caja blanca: 1 decisión (??) → V(G) = 2.
 */
export function armarHospedaje(b: BorradorHospedaje, ubicacion: Coordenada | null): DatosHospedaje {
  const c = ubicacion ?? CENTRO_LOCALIDAD[b.localidad as Localidad];
  return {
    titulo: b.titulo.trim(),
    tipo: b.tipo as TipoHospedaje,
    localidad: b.localidad as Localidad,
    precio: b.precio,
    descripcion: b.descripcion.trim(),
    contacto: soloDigitos(b.contacto),
    consentimiento: true,
    latitud: c.latitud,
    longitud: c.longitud,
  };
}
