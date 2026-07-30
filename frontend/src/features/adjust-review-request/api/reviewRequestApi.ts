// /features/adjust-review-request/api/reviewRequestApi.ts
import { reviewsApi } from '@/entities/review';
import type { ReviewResponse, ReviewPatch } from '@/entities/review';

export const reviewRequestApi = {
  async createReview(
    title: string,
    assignedId: number,
    repositoryId: number,
    channel: string
  ): Promise<ReviewResponse> {
    return reviewsApi.create(title, assignedId, repositoryId, channel);
  },

  async getReview(reviewId: number): Promise<ReviewResponse> {
    return reviewsApi.getById(reviewId);
  },

  async getReviewPatches(reviewId: number): Promise<ReviewPatch[]> {
    return reviewsApi.getPatchesByReviewId(reviewId);
  },

  async addPatchToReview(patchHash: string, reviewId: number): Promise<void> {
    await reviewsApi.addPatch(patchHash, reviewId);
  },

  async updateReviewStatus(reviewId: number, status: any): Promise<void> {
    await reviewsApi.setReviewStatus(reviewId, status);
  },
};
