import api from "../lib/api";

export async function getUsers(params = {}) {
  const { data } = await api.get("/users/", { params });
  return data;
}

export async function getAssignableUsers(params = {}) {
  const users = await getUsers(params);
  return users.filter((user) => user.role !== "ADMIN");
}

export async function createUser(payload) {
  const { data } = await api.post("/users/", payload);
  return data;
}
