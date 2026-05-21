import React, { createContext, useEffect, useState } from "react";
import api from "../services/api.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeUser = (u) => {
    if (!u) return null;
    return {
      id: u.id || u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    };
  };

  const fetchProfile = async () => {
    try {
      const res = await api.get("/api/auth/profile");
      setUser(normalizeUser(res.data.user));
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    const userObj = normalizeUser(res.data?.user);
    setUser(userObj);
    return userObj;
  };

  const register = async (payload) => {
    const { name, email, password } = payload || {};
    if (!name || !email || !password) {
      const err = new Error("Name, email and password are required");
      err.response = { data: { message: err.message } };
      throw err;
    }
    const res = await api.post("/api/auth/register", { name, email, password });
    const u = res.data?.user;
    if (!u) {
      const err = new Error("Invalid response from server");
      err.response = { data: { message: err.message } };
      throw err;
    }
    const userObj = normalizeUser(u);
    setUser(userObj);
    return userObj;
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

