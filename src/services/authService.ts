import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export function subscribeAuthState(
  callback: (user: User | null) => void,
): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Log masuk dibatalkan. Sila cuba semula apabila bersedia.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Tetingkap log masuk disekat oleh pelayar. Sila benarkan popup untuk log masuk dengan Google.',
      );
    }
    if (code === 'auth/network-request-failed') {
      throw new Error('Sambungan internet bermasalah. Sila semak rangkaian anda.');
    }
    throw new Error('Log masuk Google gagal. Sila cuba semula sebentar lagi.');
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
