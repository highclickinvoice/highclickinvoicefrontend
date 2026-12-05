import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import api from "../services/api";
import { INACTIVITY_TIMEOUT } from "../constants";

const AuthContext = createContext(null);

// JWT stored in memory for API requests
let memoryToken = null;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const inactivityTimer = useRef(null);

  const logout = useCallback(() => {
    memoryToken = null;
    window.__iqToken = null;
    sessionStorage.removeItem("iq_session_user");
    sessionStorage.removeItem("iq_session_token");
    sessionStorage.removeItem("iq_refresh_token");
    clearTimeout(inactivityTimer.current);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const resetInactivityTimer = useCallback(() => {
    clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      logout();
    }, INACTIVITY_TIMEOUT);
  }, [logout]);

  const startInactivityWatch = useCallback(() => {
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, resetInactivityTimer));
    resetInactivityTimer();

    return () => {
      events.forEach((e) =>
        window.removeEventListener(e, resetInactivityTimer),
      );
      clearTimeout(inactivityTimer.current);
    };
  }, [resetInactivityTimer]);

  useEffect(() => {
    const sessionUser = sessionStorage.getItem("iq_session_user");
    const sessionToken = sessionStorage.getItem("iq_session_token");

    if (sessionUser && sessionToken) {
      try {
        const parsed = JSON.parse(sessionUser);
        memoryToken = sessionToken;
        window.__iqToken = sessionToken;
        setUser(parsed);
        setIsAuthenticated(true);
      } catch {
        logout();
      }
    }

    setIsLoading(false);
  }, [logout]);

  useEffect(() => {
    if (isAuthenticated) {
      return startInactivityWatch();
    }
  }, [isAuthenticated, startInactivityWatch]);

  const login = useCallback(async (credentials) => {
    try {
      const response = await api.post("/auth/login/", credentials);
      const { access, refresh, user: authUser } = response.data;

      memoryToken = access;
      window.__iqToken = access;

      sessionStorage.setItem("iq_session_user", JSON.stringify(authUser));
      sessionStorage.setItem("iq_session_token", access);

      if (refresh) {
        sessionStorage.setItem("iq_refresh_token", refresh);
      }

      setUser(authUser);
      setIsAuthenticated(true);

      return { success: true };
    } catch (error) {
      const message =
        error.response?.data?.message || "Invalid email or password.";
      return { success: false, message };
    }
  }, []);

  const getToken = useCallback(() => memoryToken, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      sessionStorage.setItem("iq_session_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        getToken,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
