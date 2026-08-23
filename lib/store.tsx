"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react";
import { apiRequest } from "./api";

const DEFAULT_BASE_URL = "https://footballdata-qv1j.onrender.com";

type StoreContextType = {
  baseUrl: string;
  setBaseUrl: (url: string) => void;
  token: string | null;
  userEmail: string | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  api: <T = any>(method: string, path: string, body?: unknown) => Promise<{ status: number; ok: boolean; data: T }>;
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [baseUrl, setBaseUrlState] = useState(DEFAULT_BASE_URL);
  const [token, setToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const storedBase = localStorage.getItem("cp_base_url");
    const storedToken = localStorage.getItem("cp_token");
    const storedEmail = localStorage.getItem("cp_email");
    if (storedBase) setBaseUrlState(storedBase);
    if (storedToken) setToken(storedToken);
    if (storedEmail) setUserEmail(storedEmail);
  }, []);

  function setBaseUrl(url: string) {
    setBaseUrlState(url);
    localStorage.setItem("cp_base_url", url);
  }

  async function login(email: string, password: string) {
    const res = await apiRequest(baseUrl, null, "POST", "/auth/login", {
      email,
      password
    });
    if (res.ok && res.data?.token) {
      setToken(res.data.token);
      setUserEmail(email);
      localStorage.setItem("cp_token", res.data.token);
      localStorage.setItem("cp_email", email);
      return { ok: true, message: "Login realizado" };
    }
    return { ok: false, message: JSON.stringify(res.data) };
  }

  async function register(name: string, email: string, password: string) {
    const res = await apiRequest(baseUrl, null, "POST", "/auth/register", {
      name,
      email,
      password
    });
    return {
      ok: res.ok,
      message: res.ok ? "Conta criada com sucesso" : JSON.stringify(res.data)
    };
  }

  function logout() {
    setToken(null);
    setUserEmail(null);
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_email");
  }

  function api<T = any>(method: string, path: string, body?: unknown) {
    return apiRequest<T>(baseUrl, token, method, path, body);
  }

  return (
    <StoreContext.Provider
      value={{ baseUrl, setBaseUrl, token, userEmail, login, register, logout, api }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore precisa estar dentro de <StoreProvider>");
  return ctx;
}
