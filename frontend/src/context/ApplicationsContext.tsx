import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { ApplicationInput } from "../schemas/applicationSchema";
import { toApiError } from "../services/apiClient";
import * as service from "../services/applicationsService";
import { Application } from "../types/application";
import { useAuth } from "./AuthContext";

type ApplicationsContextType = {
  applications: Application[];
  isLoading: boolean; // first load, nothing to show yet
  isRefreshing: boolean; // reloading while the list stays visible
  loadError: string | null;
  reload: () => Promise<void>;
  // These throw an ApiError when the request fails.
  refreshApplication: (id: string) => Promise<void>;
  addApplication: (input: ApplicationInput) => Promise<void>;
  updateApplication: (id: string, input: ApplicationInput) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
};

const ApplicationsContext = createContext<ApplicationsContextType | null>(null);

// Keeps one copy of the user's applications in memory for all screens.
// The list only changes after the API confirms, so it always matches the database.
export function ApplicationsProvider({ children }: { children: ReactNode }) {
  const { token, logout } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Load the list whenever a different user logs in; empty it on logout.
  useEffect(() => {
    setApplications([]);
    setLoadError(null);
    setIsLoading(true);
    if (token === null) return;

    let cancelled = false;
    service
      .fetchApplications(token)
      .then((list) => {
        if (!cancelled) setApplications(list);
      })
      .catch((err) => {
        if (cancelled) return;
        const error = toApiError(err);
        if (error.status === 401) logout(error.message);
        else setLoadError(error.message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Runs a request with the token. A 401 means the login is no longer valid.
  async function withToken<T>(request: (token: string) => Promise<T>): Promise<T> {
    try {
      return await request(token ?? "");
    } catch (err) {
      const error = toApiError(err);
      if (error.status === 401) logout(error.message);
      throw error;
    }
  }

  function removeFromList(id: string) {
    setApplications((list) => list.filter((app) => app.id !== id));
  }

  function replaceInList(updated: Application) {
    setApplications((list) => list.map((app) => (app.id === updated.id ? updated : app)));
  }

  async function reload() {
    setIsRefreshing(true);
    try {
      setApplications(await withToken(service.fetchApplications));
      setLoadError(null);
    } catch (err) {
      setLoadError(toApiError(err).message);
    } finally {
      setIsRefreshing(false);
    }
  }

  async function refreshApplication(id: string) {
    try {
      replaceInList(await withToken((t) => service.fetchApplication(t, id)));
    } catch (err) {
      if (toApiError(err).status === 404) removeFromList(id);
      throw err;
    }
  }

  async function addApplication(input: ApplicationInput) {
    const created = await withToken((t) => service.createApplication(t, input));
    setApplications((list) => [created, ...list]);
  }

  async function updateApplication(id: string, input: ApplicationInput) {
    replaceInList(await withToken((t) => service.updateApplication(t, id, input)));
  }

  async function deleteApplication(id: string) {
    try {
      await withToken((t) => service.deleteApplication(t, id));
    } catch (err) {
      // 404: already deleted on another device, so the result is what the user wanted.
      if (toApiError(err).status !== 404) throw err;
    }
    removeFromList(id);
  }

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        isLoading,
        isRefreshing,
        loadError,
        reload,
        refreshApplication,
        addApplication,
        updateApplication,
        deleteApplication,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

export function useApplications() {
  const context = useContext(ApplicationsContext);
  if (context === null) {
    throw new Error("useApplications must be used inside ApplicationsProvider");
  }
  return context;
}
