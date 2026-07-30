import { apiClient, unwrapApiResponse } from '@/shared/api/httpClient';
import type { User } from '@/entities/user/types';
import type { ReviewPatch, ReviewResponse, ReviewStatus } from '../types';

export const reviewsApi = {
  async create(
    title: string,
    assignedId: number,
    repositoryId: number,
    pijulChannel: string
  ) {
    return unwrapApiResponse(
      await apiClient.POST('/review', {
        body: { title, assignedId, repositoryId, pijulChannel },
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

  async getMyReviews() {
    return unwrapApiResponse(await apiClient.GET('/reviews/my', {}));
  },

  async addPatch(patchHash: string, reviewRequestId: number) {
    return unwrapApiResponse(
      await apiClient.POST('/patch', {
        body: { patchHash, reviewRequestId },
      })
    );
  },

  async getPatchesByReviewId(reviewId: number): Promise<ReviewPatch[]> {
    return unwrapApiResponse(
      await apiClient.GET('/review/patches/{reviewId}', {
        params: { path: { reviewId } },
      })
    );
  },

  async getPatchesByReviewerId(reviewerId: number): Promise<ReviewResponse[]> {
    return unwrapApiResponse(
      await apiClient.GET('/reviewer/{reviewerId}', {
        params: { path: { reviewerId } },
      })
    );
  },

  async getCurrentUserWithAuth(): Promise<User> {
    return unwrapApiResponse(await apiClient.GET('/user/me'));
  },
  async setReviewStatus(reviewId: number, status: ReviewStatus) {
    return unwrapApiResponse(
      await apiClient.PATCH('/status/review/{reviewId}', {
        params: { path: { reviewId } },
        body: status,
      })
    );
  },
};
