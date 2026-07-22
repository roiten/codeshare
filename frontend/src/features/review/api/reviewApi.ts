import { apiClient, unwrapApiResponse } from '../../../shared/api/httpClient';
import { components } from '../../../../api/schema';
type User = components['schemas']['User'];

export const reviewsApi = {
  async create(title: string, assignedId: number, repositoryId: number) {
    return unwrapApiResponse(
      await apiClient.POST('/review', {
        body: { title, assignedId, repositoryId },
      })
    );
  },

  async getById(reviewId: number) {
    return unwrapApiResponse(
      await apiClient.GET('/review/{reviewId}', {
        params: { path: { reviewId } },
      })
    );
  },

  async addPatch(patchHash: string, reviewRequestId: number) {
    return unwrapApiResponse(
      await apiClient.POST('/patch', {
        body: { patchHash, reviewRequestId },
      })
    );
  },

  async getPatchesByReviewId(reviewId: number) {
    return unwrapApiResponse(
      await apiClient.GET('/review/patches/{reviewId}', {
        params: { path: { reviewId } },
      })
    );
  },

  async getPatchesByReviewerId(reviewerId: number) {
    return unwrapApiResponse(
      await apiClient.GET('/reviewer/{reviewerId}', {
        params: { path: { reviewerId } },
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
