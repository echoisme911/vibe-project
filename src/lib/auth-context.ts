import { createContext, useContext } from "react";
import type { Session, User } from "@supabase/supabase-js";

export type AuthMode = "login" | "signup";

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  dialogOpen: boolean;
  dialogMode: AuthMode;
  openAuthDialog: (mode?: AuthMode) => void;
  closeAuthDialog: () => void;
  requireAuth: (mode?: AuthMode) => boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
