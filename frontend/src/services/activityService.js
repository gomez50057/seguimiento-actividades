import api from "../lib/api";

export async function getDashboardSummary(params = {}) {
  const { data } = await api.get("/dashboard/summary/", { params });
  return data;
}

export async function getActivities(params = {}) {
  const { data } = await api.get("/activities/", { params });
  return data;
}

export async function getActivity(id) {
  const { data } = await api.get(`/activities/${id}/`);
  return data;
}

export async function createActivity(payload) {
  const { data } = await api.post("/activities/", payload);
  return data;
}

export async function updateActivity(id, payload) {
  const { data } = await api.patch(`/activities/${id}/`, payload);
  return data;
}

export async function addComment(activityId, comment) {
  const { data } = await api.post(`/activities/${activityId}/comments/`, { comment });
  return data;
}

export async function addBossObservation(activityId, observation) {
  const { data } = await api.post(`/activities/${activityId}/boss-observations/`, {
    observation
  });
  return data;
}

export async function updateBossObservation(id, observation) {
  const { data } = await api.patch(`/boss-observations/${id}/`, { observation });
  return data;
}

export async function deleteBossObservation(id) {
  await api.delete(`/boss-observations/${id}/`);
}

export async function createExtension(activityId, payload) {
  const { data } = await api.post(`/activities/${activityId}/extensions/`, payload);
  return data;
}
