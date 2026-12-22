import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";
import { clearSession, getSession, saveSession } from "../session";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user || null);
  const save = data => {
    saveSession(data);
    setUser(data.user);
    return data.user;
  };
  const logout = () => { clearSession(); setUser(null); };
  useEffect(() => {
    window.addEventListener("qd-logout", logout);
    return () => window.removeEventListener("qd-logout", logout);
  }, []);
  const login = async body => save((await api.post("/auth/login", body)).data);
  const register = async body => save((await api.post("/auth/register", body)).data);
  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
