import { useAuthStore } from "../../../store/authStore";
import { AuthService } from "../services/AuthService";

export const useAuth = () => {
  const { 
    isAuthenticated, 
    currentUser, 
    isLoading, 
    setAuthenticated, 
    setCurrentUser, 
    setLoading, 
    logout: clearStore 
  } = useAuthStore();

  const login = async (username: string, password: string) => {
    try {
      setLoading(true);
      const user = await AuthService.login(username, password);
      setCurrentUser(user);
      setAuthenticated(true);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const register = async (username: string, password: string, displayName?: string) => {
    try {
      setLoading(true);
      const user = await AuthService.register(username, password, displayName);
      // Auto login after registration
      const loggedUser = await AuthService.login(username, password);
      setCurrentUser(loggedUser);
      setAuthenticated(true);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || "Registration failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await AuthService.logout();
      clearStore();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLoading(false);
    }
  };

  const checkSession = async () => {
    try {
      setLoading(true);
      const user = await AuthService.restoreSession();
      if (user) {
        setCurrentUser(user);
        setAuthenticated(true);
        return true;
      } else {
        clearStore();
        return false;
      }
    } catch (err) {
      console.error("Check session error:", err);
      clearStore();
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    isAuthenticated,
    currentUser,
    isLoading,
    login,
    register,
    logout,
    checkSession,
  };
};
