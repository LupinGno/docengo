// T-15 / RF-01, RF-02, RF-06 (soporte) y RF-09: perfil del docente. Responsable: Carlos.
// Lógica pura: no depende de React ni de Firebase, por eso es fácil de probar.

// Correo de soporte del proyecto (RF-06: al bloquearse la cuenta se manda un mensaje a soporte).
// TEMPORAL: es el correo de Carlos. Cámbienlo cuando el equipo cree el correo del proyecto.
export const CORREO_SOPORTE = 'lopramcarlos@gmail.com';

// RF-07: el mensaje es siempre el mismo, exista o no la cuenta (no revela qué correos están registrados).
export const MENSAJE_RECUPERAR =
  'Si el correo está registrado, te llegará un enlace para cambiar tu contraseña. Revisa también la carpeta de spam.';

export const NIVELES = ['Preescolar', 'Primaria', 'Secundaria', 'Media superior'];
export const MAX_NOMBRE_PERFIL = 60;
export const MAX_INSTITUCION = 100;

export type DatosPerfil = { nombre: string; institucion: string; niveles: string[] };

/**
 * Devuelve el mensaje de error o null si todo está bien.
 * Caja blanca: 3 if → V(G) = 4.
 */
export function validarPerfil(p: DatosPerfil): string | null {
  if (!p.nombre.trim()) return 'Escribe tu nombre de referencia.';
  if (!p.institucion.trim()) return 'Escribe tu institución.';
  if (p.niveles.length === 0) return 'Elige al menos un nivel.';
  return null;
}

/**
 * "Matemáticas, , Física,Matemáticas" → ["Matemáticas", "Física"]: sin vacíos ni repetidos.
 * Sin decisiones propias → V(G) = 1.
 */
export const normalizarAreas = (texto: string) => [
  ...new Set(
    texto
      .split(',')
      .map((a) => a.trim())
      .filter((a) => a.length > 0),
  ),
];

/**
 * Selecciona o quita un nivel (chips de selección múltiple).
 * Caja blanca: 1 decisión → V(G) = 2.
 */
export function alternarNivel(niveles: string[], nivel: string): string[] {
  return niveles.includes(nivel) ? niveles.filter((n) => n !== nivel) : [...niveles, nivel];
}

/** Correo para soporte con asunto y cuerpo ya escritos. V(G) = 1. */
export const enlaceSoporte = (correo: string) =>
  `mailto:${CORREO_SOPORTE}?subject=${encodeURIComponent('Cuenta bloqueada')}&body=${encodeURIComponent(
    `Mi correo es: ${correo}`,
  )}`;
