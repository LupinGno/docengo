// Feature flags (trunk-based development).
// Un módulo sin terminar se puede subir a main si queda escondido detrás de su flag.
//
//   __DEV__  → visible al programar con Expo Go, oculto en el APK del piloto.
//   true     → módulo terminado y probado: visible para todos.
//
// Cuando un módulo lleve una semana en true sin problemas, borren su flag.

export const FLAGS = {
  lugares: true, // T-13: RF-26 a RF-29 terminados
  hospedaje: true, // T-09 y T-12: RF-35 a RF-38 terminados
  transporte: true,
  perfil: true, // T-15: RF-01, RF-02, RF-07 y RF-09 terminados
};

export type Flag = keyof typeof FLAGS;
