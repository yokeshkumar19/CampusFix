import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import type { User, LoginCredentials, RegisterPayload } from '../types/auth';
import {
  mapFirebaseUserToUser,
  loginWithFirebase,
  registerWithFirebase,
  logoutFirebase,
  requestPasswordReset,
  resendVerificationEmail,
  reloadCurrentUser,
} from '../lib/auth';
import { fetchUserProfileFromFirestore } from '../lib/firestoreService';

interface AuthContextValue {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  isEmailVerified: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string; requiresVerification?: boolean }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; error?: string; requiresVerification?: boolean }>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendVerification: () => Promise<{ success: boolean; error?: string }>;
  refreshVerificationStatus: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Subscribe to real-time Firebase Auth state changes
  useEffect(() => {
    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentFbUser) => {
      setFirebaseUser(currentFbUser);
      if (currentFbUser) {
        const mapped = mapFirebaseUserToUser(currentFbUser);
        if (isMounted) setUser(mapped);

        // Enrich with Firestore user profile data if available
        try {
          const firestoreProfile = await fetchUserProfileFromFirestore(currentFbUser.uid);
          if (firestoreProfile && isMounted) {
            setUser((prev) => {
              if (!prev || prev.id !== currentFbUser.uid) return prev;
              return {
                ...prev,
                department: firestoreProfile.department || prev.department,
                name: firestoreProfile.name || prev.name,
              };
            });
          }
        } catch {
          // Fallback to local profile
        }
      } else {
        if (isMounted) setUser(null);
      }
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const res = await loginWithFirebase(credentials);
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      const res = await registerWithFirebase(payload);
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await logoutFirebase();
      setUser(null);
      setFirebaseUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    return requestPasswordReset(email);
  };

  const resendVerification = async () => {
    return resendVerificationEmail();
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    const updated = await reloadCurrentUser();
    if (updated) {
      setUser(updated);
      return updated.emailVerified;
    }
    return false;
  };

  const isAuthenticated = Boolean(user && firebaseUser);
  const isAdmin = Boolean(user && user.role === 'admin');
  const isStudent = Boolean(user && user.role === 'student');
  const isEmailVerified = Boolean(user && user.emailVerified);

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      firebaseUser,
      isAuthenticated,
      isAdmin,
      isStudent,
      isEmailVerified,
      isLoading,
      login,
      register,
      logout,
      sendPasswordReset,
      resendVerification,
      refreshVerificationStatus,
    }),
    [user, firebaseUser, isAuthenticated, isAdmin, isStudent, isEmailVerified, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
