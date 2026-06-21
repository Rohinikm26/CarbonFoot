// ================================================================
// firebase.ts — Firebase service initialisation (placeholder config)
// Replace the firebaseConfig values with your own Firebase project.
// The app works in guest/localStorage mode without valid config.
// ================================================================

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';

// ----------------------------------------------------------------
// 🔑  REPLACE with your Firebase project config
// ----------------------------------------------------------------
const firebaseConfig = {
  apiKey:            'YOUR_API_KEY',
  authDomain:        'YOUR_PROJECT.firebaseapp.com',
  projectId:         'YOUR_PROJECT_ID',
  storageBucket:     'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId:             'YOUR_APP_ID',
  measurementId:     'YOUR_MEASUREMENT_ID',
};
// ----------------------------------------------------------------

let app: FirebaseApp;
let isFirebaseConfigured = false;

try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  // Detect placeholder config
  isFirebaseConfigured = firebaseConfig.apiKey !== 'YOUR_API_KEY';
} catch (err) {
  console.warn('[CarbonFoot] Firebase init failed — running in guest mode', err);
}

export const auth        = isFirebaseConfigured ? getAuth(app!) : null;
export const db          = isFirebaseConfigured ? getFirestore(app!) : null;
export const provider    = new GoogleAuthProvider();
export { isFirebaseConfigured };

// --- Analytics (only in browser, only if configured) ---
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (isFirebaseConfigured) {
  isSupported().then((yes) => {
    if (yes) analytics = getAnalytics(app!);
  });
}

// ================================================================
// Auth helpers
// ================================================================
export const signInWithGoogle = async (): Promise<User | null> => {
  if (!auth) {
    console.warn('[CarbonFoot] Firebase not configured — skipping sign-in');
    return null;
  }
  try {
    const result = await signInWithPopup(auth, provider);
    trackEvent('login', { method: 'google' });
    return result.user;
  } catch (err) {
    console.error('[CarbonFoot] Google sign-in error:', err);
    throw err;
  }
};

export const signOutUser = async (): Promise<void> => {
  if (!auth) return;
  await signOut(auth);
  trackEvent('logout');
};

export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

// ================================================================
// Firestore helpers
// ================================================================
export interface CarbonEntry {
  id?: string;
  userId: string;
  date: string;          // ISO YYYY-MM-DD
  transport: number;     // kg CO₂
  home: number;
  diet: number;
  shopping: number;
  total: number;
  completedActions: string[];
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  country: string;
  unit: 'kg' | 'tonnes';
  level: number;
  xp: number;
  joinedAt?: unknown;
}

/** Save or update a monthly carbon entry */
export const saveCarbonEntry = async (entry: CarbonEntry): Promise<void> => {
  if (!db) return;
  const docRef = doc(db, 'carbonEntries', `${entry.userId}_${entry.date}`);
  await setDoc(docRef, { ...entry, createdAt: serverTimestamp() }, { merge: true });
  trackEvent('carbon_entry_saved', { total: entry.total });
};

/** Fetch last 12 monthly entries for a user */
export const getCarbonHistory = async (userId: string): Promise<CarbonEntry[]> => {
  if (!db) return [];
  const q = query(
    collection(db, 'carbonEntries'),
    where('userId', '==', userId),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.slice(0, 12).map((d) => ({ id: d.id, ...d.data() } as CarbonEntry));
};

/** Get or create user profile in Firestore */
export const getUserProfile = async (user: User): Promise<UserProfile> => {
  if (!db) throw new Error('Firebase not configured');
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as UserProfile;

  const profile: UserProfile = {
    uid:         user.uid,
    displayName: user.displayName,
    email:       user.email,
    photoURL:    user.photoURL,
    country:     'Global',
    unit:        'kg',
    level:       1,
    xp:          0,
  };
  await setDoc(ref, { ...profile, joinedAt: serverTimestamp() });
  return profile;
};

/** Update user XP and level */
export const updateUserXP = async (userId: string, xpGained: number): Promise<void> => {
  if (!db) return;
  const ref = doc(db, 'users', userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current = snap.data() as UserProfile;
  const newXP    = current.xp + xpGained;
  const newLevel = Math.floor(newXP / 200) + 1;
  await updateDoc(ref, { xp: newXP, level: newLevel });
};

/** Log completed action */
export const logCompletedAction = async (userId: string, actionId: string): Promise<void> => {
  if (!db) return;
  await addDoc(collection(db, 'completedActions'), {
    userId,
    actionId,
    completedAt: serverTimestamp(),
  });
  trackEvent('action_completed', { action_id: actionId });
};

// ================================================================
// Analytics helpers
// ================================================================
export const trackEvent = (eventName: string, params?: Record<string, unknown>): void => {
  if (analytics) logEvent(analytics, eventName, params);
};
