import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";
import { clearSession, loadSession, saveSession } from "../storage/sessionStorage";
import { Session, User } from "../types/user";

type AuthContextType = {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isRestoring: boolean;
  notice: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: (notice?: string) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  // Shown on the Welcome screen, for example after the session expired.
  const [notice, setNotice] = useState<string | null>(null);

  // On startup, bring back the saved login.
  useEffect(() => {
    loadSession()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setIsRestoring(false));
  }, []);

  async function start(next: Session) {
    setNotice(null);
    setSession(next);
    // If saving fails the user is still logged in, just not after a restart.
    await saveSession(next).catch(() => {});
  }

  // login and signup throw an ApiError, which the screens display.
  async function login(email: string, password: string) {
    await start(await authService.login(email, password));
  }

  async function signup(name: string, email: string, password: string) {
    await start(await authService.register(name, email, password));
  }

  function logout(message?: string) {
    setSession(null);
    setNotice(message ?? null);
    clearSession().catch(() => {});
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isLoggedIn: session !== null,
        isRestoring,
        notice,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
