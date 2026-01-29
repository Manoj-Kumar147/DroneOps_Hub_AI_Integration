import { http } from "./http";

export async function loginEmail(payload) {
  const { data } = await http.post("/api/auth/login", payload);
  return data;
}

export async function signupEmail(payload) {
  const { data } = await http.post("/api/auth/signup", payload);
  return data;
}

export async function loginGoogle(idToken) {
  const { data } = await http.post("/api/auth/google", { idToken });
  return data;
}

export async function logout(refreshToken) {
  const { data } = await http.post("/api/auth/logout", { refreshToken });
  return data;
}
