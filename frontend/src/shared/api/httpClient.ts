import createClient from "openapi-fetch";
import type { paths } from "../../../api/schema";
import { tokenStorage } from "../utils/tokenStorage";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";

class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

type ApiResult<T> = {
  data?: T;
  error?: { message?: string };
  response: Response;
};

function unwrapApiResponse<T>({ data, error, response }: ApiResult<T>): T {
  if (error) {
    throw new HttpError(response.status, error.message ?? "Request failed");
  }

  if (data === undefined) {
    throw new HttpError(response.status, "The server returned an empty API response");
  }

  // Замечание: если бэкенд присылает JSON `null` (Go nil slice для пустого
  // списка), сюда придёт null. normalize этого случая делается в конкретных
  // API-методах через Array.isArray(...) — см. accessApi.getRepositoryUsers.
  return data;
}

const apiClient = createClient<paths>({ baseUrl: API_BASE_URL });

apiClient.use({
  onRequest({ request }) {
    const token = tokenStorage.get();
    if (!token) return;

    const headers = new Headers(request.headers);
    headers.set("Authorization", `Bearer ${token}`);
    return new Request(request, { headers });
  },
});

export { HttpError, apiClient, unwrapApiResponse };
