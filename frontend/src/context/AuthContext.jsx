import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("hermes_token"));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("hermes_user");
    return saved ? JSON.parse(saved) : null;
  });

  function login(newToken, newUser) {
    localStorage.setItem("hermes_token", newToken);
    localStorage.setItem("hermes_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("hermes_token");
    localStorage.removeItem("hermes_user");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
