import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  getCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from "../lib/api";

const AuthContext = createContext(null);

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initializationError, setInitializationError] = useState("");

  async function refreshUser() {
    setIsLoading(true);
    setInitializationError("");

    try {
      setUser(await getCurrentUser());
    } catch (error) {
      setInitializationError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      try {
        const currentUser = await getCurrentUser();
        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        if (isMounted) {
          setInitializationError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      isMounted = false;
    };
  }, []);

  async function login(credentials) {
    const currentUser = await loginAccount(credentials);
    setUser(currentUser);
  }

  async function register(details) {
    const currentUser = await registerAccount(details);
    setUser(currentUser);
  }

  async function logout() {
    await logoutAccount();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        initializationError,
        refreshUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
