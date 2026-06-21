// ================================================================
// useAuth.ts — Firebase Auth state hook with guest fallback
// ================================================================
import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange, signInWithGoogle, signOutUser, isFirebaseConfigured } from '../services/firebase';

export interface AuthState {
  user:          User | null;
  isGuest:       boolean;
  isLoading:     boolean;
  isConfigured:  boolean;
  signIn:        () => Promise<void>;
  signOut:       () => Promise<void>;
}

export function useAuth(): AuthState {
  const [user,      setUser]      = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest,   setIsGuest]   = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      setIsGuest(true);
      return;
    }

    const unsubscribe = onAuthChange((firebaseUser) => {
      setUser(firebaseUser);
      setIsGuest(!firebaseUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async () => {
    if (!isFirebaseConfigured) {
      setIsGuest(false);
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('[useAuth] Sign-in failed:', err);
      throw err;
    }
  };

  const signOut = async () => {
    if (!isFirebaseConfigured) {
      setIsGuest(true);
      return;
    }
    await signOutUser();
    setUser(null);
    setIsGuest(true);
  };

  return { user, isGuest, isLoading, isConfigured: isFirebaseConfigured, signIn, signOut };
}
