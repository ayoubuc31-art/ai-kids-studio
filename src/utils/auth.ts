import { User } from '../types';
import {
  auth,
  googleProvider,
  db,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  signOut,
  onAuthStateChanged,
  FirebaseUser,
} from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const USERS_STORAGE_KEY = 'ai_kids_studio_users';
const SESSION_STORAGE_KEY = 'ai_kids_studio_session';

interface StoredUser extends User {
  passwordHash?: string;
}

export function getUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Convert Firebase user object to App User interface
export async function formatFirebaseUser(fbUser: FirebaseUser): Promise<User> {
  const normalizedEmail = fbUser.email?.toLowerCase() || '';
  const isAdmin = normalizedEmail.includes('admin') || normalizedEmail === 'ayoubuc31@gmail.com';

  let userDocData: Partial<User> = {};
  try {
    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      userDocData = snap.data() as Partial<User>;
    } else {
      userDocData = {
        plan: isAdmin ? 'premium' : 'free',
        generationsCount: 0,
        createdAt: Date.now(),
      };
      await setDoc(userRef, {
        id: fbUser.uid,
        email: normalizedEmail,
        name: fbUser.displayName || normalizedEmail.split('@')[0] || 'User',
        avatarUrl: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalizedEmail)}`,
        plan: isAdmin ? 'premium' : 'free',
        generationsCount: 0,
        isAdmin,
        createdAt: Date.now(),
      });
    }
  } catch (e) {
    console.warn('Firestore sync optional warning:', e);
  }

  const appUser: User = {
    id: fbUser.uid,
    email: normalizedEmail,
    name: fbUser.displayName || userDocData.name || normalizedEmail.split('@')[0] || 'User',
    avatarUrl: fbUser.photoURL || userDocData.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalizedEmail)}`,
    plan: (userDocData.plan as any) || (isAdmin ? 'premium' : 'free'),
    generationsCount: userDocData.generationsCount || 0,
    isAdmin,
    createdAt: userDocData.createdAt || Date.now(),
  };

  // Keep local session updated
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: appUser.id, user: appUser }));
  return appUser;
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session.user) return session.user;
    const users = getUsers();
    const user = users.find((u) => u.id === session.userId);
    if (!user) return null;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  } catch {
    return null;
  }
}

// Subscribe to real-time Firebase Auth state change
export function subscribeToAuthChanges(onUserChanged: (user: User | null) => void) {
  return onAuthStateChanged(auth, async (fbUser) => {
    try {
      if (fbUser) {
        const appUser = await formatFirebaseUser(fbUser);
        onUserChanged(appUser);
      } else {
        const localUser = getCurrentUser();
        onUserChanged(localUser);
      }
    } catch (err) {
      console.warn('Auth state change error:', err);
      onUserChanged(getCurrentUser());
    }
  });
}

// Google Sign-In with Firebase Auth
export async function loginWithGoogle(): Promise<{ user?: User; error?: string }> {
  try {
    const res = await signInWithPopup(auth, googleProvider);
    if (res.user) {
      const appUser = await formatFirebaseUser(res.user);
      return { user: appUser };
    }
    return { error: 'Google sign in failed.' };
  } catch (err: any) {
    console.error('Google Sign-In Error:', err);
    return { error: err.message || 'Google sign-in encountered an error.' };
  }
}

// Email & Password Registration with Firebase Auth
export async function registerUser(email: string, password: string, name: string): Promise<{ user?: User; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  
  try {
    const res = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
    if (res.user) {
      await updateProfile(res.user, {
        displayName: name.trim(),
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalizedEmail)}`,
      });
      const appUser = await formatFirebaseUser(res.user);
      return { user: appUser };
    }
  } catch (err: any) {
    console.warn('Firebase registration fallback to local:', err);
    if (err.code === 'auth/email-already-in-use') {
      return { error: 'An account with this email address already exists.' };
    }
  }

  // Fallback to local storage if offline or Firebase auth fails
  const users = getUsers();
  if (users.some((u) => u.email === normalizedEmail)) {
    return { error: 'An account with this email already exists.' };
  }

  const isAdmin = normalizedEmail.includes('admin') || normalizedEmail === 'ayoubuc31@gmail.com';
  const newUser: StoredUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    email: normalizedEmail,
    name: name.trim() || normalizedEmail.split('@')[0],
    passwordHash: btoa(password),
    avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(normalizedEmail)}`,
    plan: isAdmin ? 'premium' : 'free',
    generationsCount: 0,
    isAdmin,
    createdAt: Date.now(),
  };

  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: newUser.id, user: newUser }));

  const { passwordHash, ...safeUser } = newUser;
  return { user: safeUser };
}

// Email & Password Login with Firebase Auth
export async function loginUser(email: string, password: string): Promise<{ user?: User; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const res = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    if (res.user) {
      const appUser = await formatFirebaseUser(res.user);
      return { user: appUser };
    }
  } catch (err: any) {
    console.warn('Firebase login failed, trying local store:', err);
  }

  // Local storage login fallback
  const users = getUsers();
  const user = users.find((u) => u.email === normalizedEmail);

  if (!user) {
    return { error: 'No user account found with this email. Please sign up.' };
  }

  if (user.passwordHash && user.passwordHash !== btoa(password)) {
    return { error: 'Incorrect password. Please try again.' };
  }

  const { passwordHash, ...safeUser } = user;
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: safeUser.id, user: safeUser }));
  return { user: safeUser };
}

// Password Reset via Firebase Auth
export async function requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    await sendPasswordResetEmail(auth, normalizedEmail);
    return {
      success: true,
      message: `Password reset link sent to ${normalizedEmail}. Please check your inbox.`,
    };
  } catch (err: any) {
    console.warn('Firebase reset email notice:', err);
  }

  const users = getUsers();
  const user = users.find((u) => u.email === normalizedEmail);
  if (!user) {
    return { success: false, message: 'No account registered with this email address.' };
  }

  return {
    success: true,
    message: `Password reset request logged for ${normalizedEmail}.`,
  };
}

// Update User Profile
export async function updateUserProfile(
  userId: string,
  updates: { name?: string; avatarUrl?: string; newPassword?: string }
): Promise<{ user?: User; error?: string }> {
  const currentUser = auth.currentUser;
  
  if (currentUser) {
    try {
      if (updates.name || updates.avatarUrl) {
        await updateProfile(currentUser, {
          displayName: updates.name || currentUser.displayName,
          photoURL: updates.avatarUrl || currentUser.photoURL,
        });
      }
      if (updates.newPassword) {
        await updatePassword(currentUser, updates.newPassword);
      }
      const appUser = await formatFirebaseUser(currentUser);
      return { user: appUser };
    } catch (err: any) {
      console.warn('Firebase profile update issue:', err);
    }
  }

  // Local update fallback
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    if (updates.name) users[idx].name = updates.name.trim();
    if (updates.avatarUrl) users[idx].avatarUrl = updates.avatarUrl;
    if (updates.newPassword) users[idx].passwordHash = btoa(updates.newPassword);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    const { passwordHash, ...safeUser } = users[idx];
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId: safeUser.id, user: safeUser }));
    return { user: safeUser };
  }

  return { error: 'User profile update failed.' };
}

// Update User Plan
export function updateUserPlan(userId: string, newPlan: 'free' | 'pro' | 'premium'): User | null {
  const current = getCurrentUser();
  if (current && current.id === userId) {
    const updated = { ...current, plan: newPlan };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId, user: updated }));
    
    // Also sync to firestore if logged in with Firebase
    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', userId);
        updateDoc(userRef, { plan: newPlan }).catch(() => {});
      } catch (e) {}
    }
    return updated;
  }
  return null;
}

// Increment Generations Count
export function incrementUserGenerations(userId: string): User | null {
  const current = getCurrentUser();
  if (current && current.id === userId) {
    const updated = { ...current, generationsCount: (current.generationsCount || 0) + 1 };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ userId, user: updated }));
    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', userId);
        updateDoc(userRef, { generationsCount: updated.generationsCount }).catch(() => {});
      } catch (e) {}
    }
    return updated;
  }
  return null;
}

// Logout User
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (e) {}
  localStorage.removeItem(SESSION_STORAGE_KEY);
}
