import { createContext, useContext, useEffect, useState } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(authService.getCurrentUser());

  // api.js fires this when the server rejects our token; ProtectedRoute then sends the user to /login.
  useEffect(() => {
    const handleExpired = () => setUser(null);
    window.addEventListener("asm:session-expired", handleExpired);
    return () => window.removeEventListener("asm:session-expired", handleExpired);
  }, []);

  const login = async (email, password) => {
    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (userData) => {
    return authService.register(userData);
  };

  const loginWithGoogle = async (idToken) => {
    const loggedInUser = await authService.loginWithGoogle(idToken);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const loginWithGithub = async (code, redirectUri) => {
    const loggedInUser = await authService.loginWithGithub(code, redirectUri);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const loginWithFacebook = async (code, redirectUri) => {
    const loggedInUser = await authService.loginWithFacebook(code, redirectUri);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUserInContext = (updatedUser) => setUser(updatedUser);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUserInContext,
        loginWithGoogle,
        loginWithGithub,
        loginWithFacebook,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
