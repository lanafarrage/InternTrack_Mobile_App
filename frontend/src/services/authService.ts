import { Session } from "../types/user";
import { apiRequest } from "./apiClient";

export function login(email: string, password: string) {
  return apiRequest<Session>("/auth/login", { method: "POST", body: { email, password } });
}

export function register(name: string, email: string, password: string) {
  return apiRequest<Session>("/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}
