const ACCESS_KEY = "activity_access_token";
const REFRESH_KEY = "activity_refresh_token";
const USER_KEY = "activity_user";

function storage() {
  if (typeof window === "undefined") return null;
  return window.sessionStorage;
}

export function saveSession({ access, refresh, user }) {
  const store = storage();
  if (!store) return;
  store.setItem(ACCESS_KEY, access);
  store.setItem(REFRESH_KEY, refresh);
  if (user) store.setItem(USER_KEY, JSON.stringify(user));
}

export function getAccessToken() {
  return storage()?.getItem(ACCESS_KEY) || null;
}

export function getRefreshToken() {
  return storage()?.getItem(REFRESH_KEY) || null;
}

export function getCurrentUser() {
  const raw = storage()?.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user) {
  storage()?.setItem(USER_KEY, JSON.stringify(user));
}

export function logout() {
  const store = storage();
  if (!store) return;
  store.removeItem(ACCESS_KEY);
  store.removeItem(REFRESH_KEY);
  store.removeItem(USER_KEY);
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}
