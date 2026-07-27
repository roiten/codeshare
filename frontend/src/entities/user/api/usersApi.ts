import { apiClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type { User } from '../types';

export const usersApi = {
  async getUsersByEmail(email: string) {
    return unwrapApiResponse(
      await apiClient.GET('/user/email/{email}', {
        params: {
          path: { email },
        },
      })
    );
  },

  async getCurrentUserWithAuth(): Promise<User> {
    return unwrapApiResponse(await apiClient.GET('/user/me'));
  },
};
