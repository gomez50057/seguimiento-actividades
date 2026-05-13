import api from "../lib/api";
import { saveSession, setCurrentUser } from "../lib/auth";

export async function login({ username, password }) {
  const { data } = await api.post("/auth/login/", { username, password });
  saveSession({ access: data.access, refresh: data.refresh, user: data.user });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me/");
  setCurrentUser(data);
  return data;
}
