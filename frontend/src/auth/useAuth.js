import { useMemo } from "react";
import { clearSession, getUser, getRefreshToken } from "./authStorage";
import { logout as apiLogout } from "../api/auth";

export function useAuth() {
  const user = useMemo(() => getUser(), []);

  async function logout() {
    const rt = getRefreshToken();
    try {
      if (rt) await apiLogout(rt);
    } catch {}
    clearSession();
    window.location.href = "/login";
  }

  return { user, logout };
}
