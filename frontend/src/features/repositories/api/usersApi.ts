import { apiClient, unwrapApiResponse } from '../../../shared/api/httpClient';
import { components } from '../../../../api/schema';
type User = components['schemas']['User'];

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
    return unwrapApiResponse(
      await apiClient.GET('/user/me', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      })
    );
  },
};
