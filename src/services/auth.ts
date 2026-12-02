// Registro, inicio y cierre de sesión (RF-05, RF-06, RF-08), perfil (RF-01) y eliminar cuenta (RF-09).
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export async function registrar(nombre: string, correo: string, contrasena: string) {
  const cred = await createUserWithEmailAndPassword(auth, correo.trim(), contrasena);
  await updateProfile(cred.user, { displayName: nombre.trim() });
  // Perfil del docente (RF-01). El rol "admin" solo se asigna a mano en la consola.
  await setDoc(doc(db, 'usuarios', cred.user.uid), {
    nombre: nombre.trim(),
    correo: correo.trim(),
    rol: 'docente',
    institucion: '',
    creado: Date.now(),
  });
  return cred.user;
}

export function iniciarSesion(correo: string, contrasena: string) {
  return signInWithEmailAndPassword(auth, correo.trim(), contrasena);
}

// RF-07
export function restablecerContrasena(correo: string) {
  return sendPasswordResetEmail(auth, correo.trim());
}

export function cerrarSesion() {
  return signOut(auth);
}

// RF-01: el nombre también se guarda en la cuenta, para los mensajes y lugares nuevos.
export async function actualizarNombre(nombre: string) {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: nombre.trim() });
}

// RF-09: eliminar la cuenta. Firebase pide volver a escribir la contraseña antes de borrar.
// Se borran el perfil (usuarios/{uid}), el registro de avisos (avisos/{uid}) y la cuenta.
// Las publicaciones (alertas, lugares, mensajes, hospedajes) se conservan.
export async function eliminarCuenta(contrasena: string) {
  const usuario = auth.currentUser;
  if (!usuario?.email) throw new Error('Sin sesión');
  await reauthenticateWithCredential(usuario, EmailAuthProvider.credential(usuario.email, contrasena));
  await deleteDoc(doc(db, 'avisos', usuario.uid));
  await deleteDoc(doc(db, 'usuarios', usuario.uid));
  await deleteUser(usuario);
}
