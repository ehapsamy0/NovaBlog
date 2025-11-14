import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { getCurrentUser, login as loginRequest } from "../api/auth";
import { registerAuthTokenHandlers } from "../api/client";
import type { User } from "../api/types";

type AuthState = {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
};

type AuthContextValue = AuthState & {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setTokens: (accessToken: string | null, refreshToken: string | null) => void;
};

const INITIAL_STATE: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: true,
};

const STORAGE_KEY = "authTokens";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState<AuthState>(INITIAL_STATE);
  const tokensRef = useRef<{ accessToken: string | null; refreshToken: string | null }>({
    accessToken: null,
    refreshToken: null,
  });

  const updateTokens = useCallback((accessToken: string | null, refreshToken: string | null) => {
    tokensRef.current = { accessToken, refreshToken };

    if (accessToken && refreshToken) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ accessToken, refreshToken }),
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }

    setState((prev) => ({
      ...prev,
      accessToken,
      refreshToken,
    }));
  }, []);

  const logout = useCallback(() => {
    updateTokens(null, null);
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
    });
  }, [updateTokens]);

  const login = useCallback(
    async (username: string, password: string) => {
      setState((prev) => ({ ...prev, isLoading: true }));

      try {
        const tokens = await loginRequest(username, password);
        updateTokens(tokens.access, tokens.refresh);
        const user = await getCurrentUser();

        setState((prev) => ({
          ...prev,
          user,
          isLoading: false,
        }));
      } catch (error) {
        logout();
        throw error;
      }
    },
    [logout, updateTokens],
  );

  useEffect(() => {
    registerAuthTokenHandlers({
      getTokens: () => tokensRef.current,
      setTokens: (accessToken, refreshToken) => {
        updateTokens(accessToken, refreshToken);
      },
      logout,
    });
  }, [logout, updateTokens]);

  useEffect(() => {
    let isMounted = true;

    const hydrate = async () => {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (!stored) {
        if (isMounted) {
          setState((prev) => ({ ...prev, isLoading: false }));
        }
        return;
      }

      try {
        const parsed = JSON.parse(stored) as {
          accessToken?: string;
          refreshToken?: string;
        };

        if (parsed.accessToken && parsed.refreshToken) {
          updateTokens(parsed.accessToken, parsed.refreshToken);

          try {
            const user = await getCurrentUser();
            if (isMounted) {
              setState((prev) => ({
                ...prev,
                user,
                isLoading: false,
              }));
            }
            return;
          } catch {
            if (isMounted) {
              logout();
            }
            return;
          }
        } else if (isMounted) {
          logout();
        }
      } catch {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setState((prev) => ({ ...prev, isLoading: false }));
        }
      }
    };

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, [logout, updateTokens]);

  const value: AuthContextValue = {
    ...state,
    login,
    logout,
    setTokens: updateTokens,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
