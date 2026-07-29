import { apiClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type { AuthResponse, Credentials } from '@/entities/user';

const authApi = {
  async login(credentials: Credentials): Promise<AuthResponse> {
    return unwrapApiResponse(
      await apiClient.POST('/auth/login', { body: credentials }),
    );
  },
  async register(credentials: Credentials): Promise<AuthResponse> {
    return unwrapApiResponse(
      await apiClient.POST('/auth/register', { body: credentials }),
    );
  },
};

export { authApi };
