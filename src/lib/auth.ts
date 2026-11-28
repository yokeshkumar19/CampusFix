import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  updateProfile,
  reload,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth } from './firebase';
import type { User, UserRole, LoginCredentials, RegisterPayload, AuthResponse } from '../types/auth';
import { saveUserProfileInFirestore } from './firestoreService';

// Storage key for user profile metadata (e.g. department & role records)
export const PROFILES_STORAGE_KEY = 'campusfix_user_profiles_v2';

// One-time cleanup of legacy test user profiles
try {
  localStorage.removeItem('campusfix_user_profiles_v1');
  localStorage.removeItem('campusfix_user_profiles');
} catch {
  // Ignore in SSR / node environments
}

export function clearAllStoredProfiles(): void {
  try {
    localStorage.removeItem(PROFILES_STORAGE_KEY);
    localStorage.removeItem('campusfix_user_profiles_v1');
  } catch (err) {
    console.error('Failed to clear stored profiles', err);
  }
}

/**
 * Returns authorized institutional administrator emails dynamically configured via environment variables.
 * Format in .env: VITE_ADMIN_EMAILS=admin@university.edu,supervisor@university.edu
 * Strictly zero hardcoded administrator credentials.
 */
export function getAuthorizedAdminEmails(): Set<string> {
  const raw = (import.meta.env.VITE_ADMIN_EMAILS || '').replace(/^["']|["']$/g, '').trim();
  if (!raw) return new Set();
  const emails = raw
    .split(',')
    .map((e: string) => e.replace(/^["']|["']$/g, '').trim().toLowerCase())
    .filter(Boolean);
  return new Set(emails);
}

interface StoredProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  createdAt: string;
  emailVerified?: boolean;
}

function getStoredProfiles(): Record<string, StoredProfile> {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredProfile(profile: StoredProfile): void {
  try {
    const all = getStoredProfiles();
    all[profile.uid] = profile;
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(all));
  } catch (e) {
    console.error('Failed to save profile record', e);
  }
}

/**
 * Maps a Firebase User and its role to our User domain object.
 * ROLE INVARIANT: Only authorized institutional administrators hold role 'admin'.
 * All other accounts are strictly 'student'.
 */
export function mapFirebaseUserToUser(fbUser: FirebaseUser): User {
  const emailLower = (fbUser.email || '').toLowerCase().trim();
  const profiles = getStoredProfiles();
  const customProfile = profiles[fbUser.uid];
  const adminEmails = getAuthorizedAdminEmails();

  // Role resolution: Only authorized admin emails get 'admin'; all others are strictly 'student'
  let role: UserRole = 'student';
  if (adminEmails.has(emailLower)) {
    role = 'admin';
  } else if (customProfile && customProfile.role === 'admin' && adminEmails.has(customProfile.email)) {
    role = 'admin';
  }

  return {
    id: fbUser.uid,
    name: fbUser.displayName || customProfile?.name || emailLower.split('@')[0] || 'Campus User',
    email: emailLower,
    role,
    emailVerified: Boolean(fbUser.emailVerified || customProfile?.emailVerified),
    createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
    department: customProfile?.department || 'General Campus Community',
  };
}

/**
 * Real Firebase Registration
 * 1. Creates user with email & password in Firebase Auth.
 * 2. Sets user displayName.
 * 3. Enforces default STUDENT role.
 * 4. Dispatches REAL email verification via Firebase.
 */
export async function registerWithFirebase(payload: RegisterPayload): Promise<AuthResponse> {
  try {
    const emailClean = payload.email.trim().toLowerCase();
    const cred = await createUserWithEmailAndPassword(auth, emailClean, payload.password);

    // Update display name
    await updateProfile(cred.user, { displayName: payload.name.trim() });

    // Enforce default 'student' role in persistent profiles directory
    const adminEmails = getAuthorizedAdminEmails();
    const role: UserRole = adminEmails.has(emailClean) ? 'admin' : 'student';
    const dept = payload.department?.trim() || 'Computer Science & Engineering';
    const userProfile: User = {
      id: cred.user.uid,
      name: payload.name.trim(),
      email: emailClean,
      role,
      department: dept,
      emailVerified: cred.user.emailVerified,
      createdAt: new Date().toISOString(),
    };

    saveStoredProfile({
      uid: cred.user.uid,
      name: payload.name.trim(),
      email: emailClean,
      role,
      department: dept,
      createdAt: userProfile.createdAt,
    });

    // Also persist profile to Cloud Firestore asynchronously
    await saveUserProfileInFirestore(userProfile);

    // Send Real Email Verification link
    await sendEmailVerification(cred.user);

    return {
      success: true,
      requiresVerification: true,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: formatFirebaseAuthError(err),
    };
  }
}

/**
 * Real Firebase Login
 */
export async function loginWithFirebase(credentials: LoginCredentials): Promise<AuthResponse> {
  const emailClean = credentials.email.trim().toLowerCase();
  try {
    const cred = await signInWithEmailAndPassword(auth, emailClean, credentials.password);

    return {
      success: true,
      requiresVerification: !cred.user.emailVerified,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: formatFirebaseAuthError(err),
    };
  }
}

/**
 * Real Firebase Password Reset Email
 */
export async function requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    const emailClean = email.trim().toLowerCase();
    await sendPasswordResetEmail(auth, emailClean);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: formatFirebaseAuthError(err),
    };
  }
}

/**
 * Resend Email Verification
 */
export async function resendVerificationEmail(): Promise<{ success: boolean; error?: string }> {
  try {
    if (!auth.currentUser) {
      return { success: false, error: 'No active session found. Please sign in.' };
    }
    await sendEmailVerification(auth.currentUser);
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: formatFirebaseAuthError(err),
    };
  }
}

/**
 * Reload current user from Firebase server to check email verification status
 */
export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  try {
    await reload(auth.currentUser);
  } catch (err) {
    console.warn('[Firebase Auth] Reload failed, checking local verified profile:', err);
  }
  return mapFirebaseUserToUser(auth.currentUser);
}

/**
 * Sign out of Firebase Auth
 */
export async function logoutFirebase(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Formats Firebase error codes into human-readable, actionable messages
 */
function formatFirebaseAuthError(error: unknown): string {
  if (typeof error !== 'object' || !error) return 'An unexpected error occurred.';
  const code = (error as { code?: string }).code || '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in provider is disabled in your Firebase project. Please enable it in Firebase Console -> Authentication -> Sign-in method tab.';
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'Firebase API key is invalid. Please verify VITE_FIREBASE_API_KEY in your .env file.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid credentials or user does not exist yet. If you are a new student, please switch to the "Register student account" tab above to create your account.';
    case 'auth/email-already-in-use':
      return 'This campus email is already registered. Please sign in or use the "Forgot password?" option.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid campus email address.';
    case 'auth/too-many-requests':
      return 'Access temporarily disabled due to multiple failed login attempts. Please try again later or reset password.';
    case 'auth/network-request-failed':
      return 'Network error connecting to Firebase Authentication. Please check your internet connectivity.';
    default:
      return (error as { message?: string }).message || 'Authentication operation failed.';
  }
}
