import axios from "axios";

const API_URL = "http://localhost:5028/api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export const login = async (data: LoginRequest) => {
  const response = await axios.post<LoginResponse>(
    `${API_URL}/auth/login`,
    data,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  localStorage.setItem("token", response.data.token);
};

type TokenClaims = {
  role?: string;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: string;
  permission?: string | string[];
};

function getTokenClaims(): TokenClaims | null {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const normalized = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(normalized)) as TokenClaims;
  } catch {
    return null;
  }
}

export function getCurrentRole(): string | null {
  const claims = getTokenClaims();
  return claims?.role ?? claims?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ?? null;
}

export function hasPagePermission(permission: string): boolean {
  const claims = getTokenClaims();
  if (getCurrentRole()?.toLowerCase() === "superadmin") return true;
  const permissions = claims?.permission;
  return Array.isArray(permissions) ? permissions.includes(permission) : permissions === permission;
}
