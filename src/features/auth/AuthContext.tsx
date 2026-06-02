import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readJson, writeJson, type KeyValueStorage } from '../../lib/storage';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  completeRegistration: (user: AuthUser) => void;
  signOut: () => void;
}

const AUTH_STORAGE_KEY = 'registration_demo_user_v1';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser(window.localStorage));

  const completeRegistration = useCallback((nextUser: AuthUser) => {
    writeJson(window.localStorage, AUTH_STORAGE_KEY, nextUser);
    setUser(nextUser);
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      completeRegistration,
      signOut,
    }),
    [completeRegistration, signOut, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}

function readStoredUser(storage: KeyValueStorage): AuthUser | null {
  return readJson(storage, AUTH_STORAGE_KEY, isAuthUser);
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as AuthUser;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.email === 'string'
  );
}
