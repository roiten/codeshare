import { apiClient, unwrapApiResponse } from '../../../shared/api/httpClient';

export const reviewsApi = {
  async create(
    title: string,
    assignedId: number,
    repositoryId: number,
    authorName: string
  ) {
    return unwrapApiResponse(
      await apiClient.POST('/review', {
        body: { title, assignedId, repositoryId, authorName },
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
};
