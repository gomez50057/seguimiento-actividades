import api from "../lib/api";

export async function getProjects(params = {}) {
  const { data } = await api.get("/projects/", { params });
  return data;
}

export async function createProject(payload) {
  const { data } = await api.post("/projects/", payload);
  return data;
}

export async function updateProject(id, payload) {
  const { data } = await api.patch(`/projects/${id}/`, payload);
  return data;
}
