// T-22 / RF-44: carga de datos por lote (servicios y hospedajes). Responsable: Carlos.
// Lógica pura: no depende de React ni de Firebase. La usa scripts/cargar-lote.ts.
// Regla: si UNA fila tiene error, no se sube nada (todo o nada).
import { armarHospedaje, telefonoValido, validarHospedaje, soloDigitos } from './hospedaje';

export const COLECCIONES_LOTE = ['servicios', 'hospedajes'] as const;
export type ColeccionLote = (typeof COLECCIONES_LOTE)[number];

export type ErrorDeFila = { fila: number; mensaje: string };

/**
 * Revisa todas las filas. Las filas se numeran desde 1, como las ve quien llenó el archivo.
 * Caja blanca (función interna del forEach): 1 if → V(G) = 2.
 */
export function validarLote<T>(filas: T[], validar: (f: T) => string | null) {
  const validas: T[] = [];
  const errores: ErrorDeFila[] = [];
  filas.forEach((f, i) => {
    const error = validar(f);
    if (error) errores.push({ fila: i + 1, mensaje: error });
    else validas.push(f);
  });
  return { validas, errores };
}

/** Con id se actualiza ese documento (volver a cargar no duplica); sin id se crea uno nuevo. V(G) = 2. */
export const operacionDeFila = (f: { id?: string }) => (f.id ? 'actualizar' : 'crear');

// ---------- Servicios (RF-16 a RF-19) ----------

export const TIPOS_SERVICIO = ['farmacia', 'papeleria', 'supermercado', 'parada'];
const HORARIO = /^\d{1,2}:\d{2} a \d{1,2}:\d{2}$/; // mismo formato que src/lib/servicios.ts

export type FilaServicio = {
  id?: string;
  nombre: string;
  tipo: string;
  latitud: number;
  longitud: number;
  direccion?: string;
  horario?: string;
  telefono?: string;
};

/** Caja blanca: 5 if + 4 operadores || / && → V(G) = 10 (justo en el límite: no agregar más condiciones aquí). */
export function validarServicio(s: FilaServicio): string | null {
  if (typeof s.nombre !== 'string' || !s.nombre.trim()) return 'Falta el nombre.';
  if (!TIPOS_SERVICIO.includes(s.tipo)) return `Tipo inválido. Usa: ${TIPOS_SERVICIO.join(', ')}.`;
  if (typeof s.latitud !== 'number' || typeof s.longitud !== 'number') return 'Faltan latitud y longitud (números).';
  if (s.horario && !HORARIO.test(s.horario)) return 'El horario debe tener el formato "9:00 a 21:00".';
  if (s.telefono && !telefonoValido(s.telefono)) return 'El teléfono debe tener 10 dígitos.';
  return null;
}

// ---------- Hospedajes (RF-35, RF-36) ----------

export type FilaHospedaje = {
  id?: string;
  titulo: string;
  tipo: string;
  localidad: string;
  precio: number;
  descripcion: string;
  contacto: string;
  consentimiento: boolean;
  latitud?: number;
  longitud?: number;
};

/** En el JSON el consentimiento debe ser exactamente `true`. V(G) = 1. */
const aBorrador = (h: FilaHospedaje) => ({ ...h, consentimiento: h.consentimiento === true });

/** Mismas reglas que el formulario de la app. Sin consentimiento del arrendador no se sube. V(G) = 1. */
export const validarFilaHospedaje = (h: FilaHospedaje) => validarHospedaje(aBorrador(h));

// ---------- Armar lo que se guarda ----------

/** Quita los campos vacíos: Firestore no acepta `undefined`. V(G) = 1. */
const sinVacios = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** Servicio listo para guardar (sin id). V(G) = 2 por el teléfono opcional. */
export function armarServicio(s: FilaServicio, autorId: string) {
  return sinVacios({
    nombre: s.nombre.trim(),
    tipo: s.tipo,
    latitud: s.latitud,
    longitud: s.longitud,
    direccion: s.direccion,
    horario: s.horario,
    telefono: s.telefono ? soloDigitos(s.telefono) : undefined,
    autorId,
  });
}

/** Hospedaje listo para guardar (sin id). Sin coordenadas: centro de la localidad. V(G) = 2. */
export function armarFilaHospedaje(h: FilaHospedaje, autorId: string, fecha: number) {
  const ubicacion = typeof h.latitud === 'number' ? { latitud: h.latitud, longitud: h.longitud as number } : null;
  return { ...armarHospedaje(aBorrador(h), ubicacion), autorId, fecha };
}
