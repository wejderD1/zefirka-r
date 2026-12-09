import { API_URL, DEMO_CREDENTIALS, IS_DEMO_MODE } from "../config/api";

const TOKEN_KEY = "zefirka_admin_token";
const DEMO_CREDS_KEY = "zefirka_demo_admin_creds_v1";

function getDemoCreds() {
  try {
    const raw = localStorage.getItem(DEMO_CREDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { ...DEMO_CREDENTIALS };
}

export function getAuthToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token, remember = false) {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAuthToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getAuthHeaders(extra = {}) {
  const token = getAuthToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function loginAdmin(username, password, remember = false) {
  if (IS_DEMO_MODE) {
    const stored = getDemoCreds();
    if (
      String(username || "").trim().toLowerCase() !==
        stored.username.toLowerCase() ||
      String(password || "") !== stored.password
    ) {
      throw new Error(
        `Nieprawidłowy login lub hasło (Demo: ${stored.username} / ${stored.password}).`
      );
    }
    const token = `demo-jwt-${btoa(stored.username)}-${Date.now()}`;
    setAuthToken(token, remember);
    return {
      token,
      user: { username: stored.username, role: "admin" },
      message: "Zalogowano w trybie Demo.",
    };
  }

  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Nieprawidłowe dane logowania.");
  }

  setAuthToken(data.token, remember);
  return data;
}

export async function checkAdminSession() {
  const token = getAuthToken();
  if (!token) return null;

  if (IS_DEMO_MODE) {
    if (!token.startsWith("demo-jwt-")) {
      clearAuthToken();
      return null;
    }
    const stored = getDemoCreds();
    return { username: stored.username, role: "admin" };
  }

  const response = await fetch(`${API_URL}/api/auth/me`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    clearAuthToken();
    return null;
  }

  const data = await response.json().catch(() => null);
  return data?.user || null;
}

export async function changeAdminCredentials({
  currentPassword,
  newUsername,
  newPassword,
}) {
  if (IS_DEMO_MODE) {
    const stored = getDemoCreds();
    if (String(currentPassword || "") !== stored.password) {
      throw new Error("Obecne hasło jest nieprawidłowe.");
    }
    const updated = {
      username: (newUsername || stored.username).trim(),
      password: newPassword || stored.password,
    };
    if (updated.username.length < 3) {
      throw new Error("Login musi mieć co najmniej 3 znaki.");
    }
    if (updated.password.length < 8) {
      throw new Error("Nowe hasło musi mieć co najmniej 8 znaków.");
    }
    localStorage.setItem(DEMO_CREDS_KEY, JSON.stringify(updated));
    const token = `demo-jwt-${btoa(updated.username)}-${Date.now()}`;
    const isPersistent = Boolean(localStorage.getItem(TOKEN_KEY));
    setAuthToken(token, isPersistent);
    return {
      token,
      user: { username: updated.username, role: "admin" },
      message: "Dane logowania (Demo) zostały zaktualizowane w przeglądarce.",
    };
  }

  const response = await fetch(`${API_URL}/api/auth/change-password`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ currentPassword, newUsername, newPassword }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Nie udało się zmienić hasła.");
  }

  if (data.token) {
    const isPersistent = Boolean(localStorage.getItem(TOKEN_KEY));
    setAuthToken(data.token, isPersistent);
  }
  return data;
}
