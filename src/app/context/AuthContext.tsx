import { createContext, useContext, useState, ReactNode } from "react";
import api, { setToken, clearToken } from "../../lib/api";

export type UserRole = "candidate" | "interviewer" | "admin";

export interface User {
  email: string;
  role: UserRole;
  name: string;
  picture?: string;
  isGoogle?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (email: string, name: string, picture?: string) => void;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ── Mock fallback (used when backend is not running) ──
const MOCK_USERS: Record<string, { password: string; role: UserRole; name: string }> = {
  "candidate@hireflow.com":   { password: "candidate123",   role: "candidate",   name: "Arjun Mehta"  },
  "interviewer@hireflow.com": { password: "interviewer123", role: "interviewer", name: "Priya Nair"   },
  "admin@hireflow.com":       { password: "admin123",       role: "admin",       name: "Neha Kapoor"  },
};

function assignRole(email: string): UserRole {
  const lower = email.toLowerCase();
  if (lower.includes("admin"))       return "admin";
  if (lower.includes("interviewer")) return "interviewer";
  return "candidate";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]           = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // ── Try real backend first ──
      const res = await api.post("/api/v1/auth/login", { email, password });
      setToken(res.data.access_token);
      setUser({
        email,
        role: res.data.role,
        name: res.data.name,
      });
    } catch (err: any) {
      // ── If backend is unreachable (network error), fall back to mock ──
      if (!err.response) {
        const mockUser = MOCK_USERS[email.toLowerCase()];
        if (mockUser && mockUser.password === password) {
          setUser({ email, role: mockUser.role, name: mockUser.name });
          setIsLoading(false);
          return;
        }
        setError("Incorrect email or password.");
        setIsLoading(false);
        throw err;
      }
      // ── Backend responded with an error (wrong credentials etc.) ──
      const msg = err.response?.data?.detail || "Incorrect email or password.";
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = (email: string, name: string, picture?: string) => {
    const role = assignRole(email);
    setUser({ email, name, picture, role, isGoogle: true });
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}