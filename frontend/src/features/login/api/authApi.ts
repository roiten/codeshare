import { httpClient } from "../../../shared/api/httpClient";
import type { AuthResponse, Credentials } from "../types";

export const authApi = {
  login: (credentials: Credentials) =>
    httpClient.post<AuthResponse>("/auth/login", credentials),
  register: (credentials: Credentials) =>
    httpClient.post<AuthResponse>("/auth/register", credentials),
};
