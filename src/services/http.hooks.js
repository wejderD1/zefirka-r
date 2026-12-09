import { useCallback } from "react";
import { IS_DEMO_MODE } from "../config/api";
import { getAuthHeaders, clearAuthToken, getAuthToken } from "./auth";
import { handleDemoRequest } from "./demoApi";

export const useHttp = () => {
  const request = useCallback(
    async (
      url,
      method = "GET",
      body = null,
      headers = { "Content-Type": "application/json" },
      { withAuth = false } = {}
    ) => {
      if (IS_DEMO_MODE) {
        if (withAuth && !getAuthToken()) {
          const err = new Error("Brak autoryzacji. Zaloguj się ponownie.");
          err.status = 401;
          throw err;
        }
        return handleDemoRequest(url, method, body);
      }

      const isFormData = body instanceof FormData;
      const baseHeaders = isFormData ? {} : headers;
      const finalHeaders = withAuth ? getAuthHeaders(baseHeaders) : baseHeaders;

      const response = await fetch(url, {
        method,
        body,
        headers: finalHeaders,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 && withAuth) {
          clearAuthToken();
        }
        const error = new Error(
          data.message || `Błąd połączenia (status ${response.status})`
        );
        error.status = response.status;
        throw error;
      }

      return data;
    },
    []
  );

  return { request };
};
