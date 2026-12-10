import api from "./client";

export const fetchSession = async () => {
  const { data } = await api.get("/api/auth/me");
  return data.data;
};

export const loginAdmin = async (username, password) => {
  const { data } = await api.post("/api/auth/login", { username, password });
  return data.data;
};

export const logoutAdmin = async () => {
  await api.post("/api/auth/logout");
};
