import { ApplicationInput } from "../schemas/applicationSchema";
import { Application } from "../types/application";
import { apiRequest } from "./apiClient";

export function fetchApplications(token: string) {
  return apiRequest<Application[]>("/applications", { token });
}

export function fetchApplication(token: string, id: string) {
  return apiRequest<Application>(`/applications/${encodeURIComponent(id)}`, { token });
}

export function createApplication(token: string, input: ApplicationInput) {
  return apiRequest<Application>("/applications", { method: "POST", body: input, token });
}

export function updateApplication(token: string, id: string, input: ApplicationInput) {
  return apiRequest<Application>(`/applications/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
    token,
  });
}

export function deleteApplication(token: string, id: string) {
  return apiRequest<{ id: string }>(`/applications/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}
