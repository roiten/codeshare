import { apiClient, unwrapApiResponse } from '../../../shared/api/httpClient';
import type { components } from '../../../../api/schema';

type CreateCommentRequest = components['schemas']['CreateCommentRequest'];
type UpdateCommentRequest = components['schemas']['UpdateCommentRequest'];
type CommentResponse = components['schemas']['CommentResponse'];

const commentsApi = {
  async createComment(request: CreateCommentRequest): Promise<CommentResponse> {
    return unwrapApiResponse(
      await apiClient.POST('/comment', { body: request })
    );
  },

  async getCommentsByReviewId(reviewId: number): Promise<CommentResponse[]> {
    return unwrapApiResponse(
      await apiClient.GET('/comments/review/{reviewId}', {
        params: { path: { reviewId } },
      })
    );
  },

  async getCommentsByPatchId(
    reviewPatchId: number
  ): Promise<CommentResponse[]> {
    return unwrapApiResponse(
      await apiClient.GET('/comments/patch/{reviewPatchId}', {
        params: { path: { reviewPatchId } },
      })
    );
  },

  async updateComment(commentId: number, text: string): Promise<void> {
    const request: UpdateCommentRequest = { text };
    await unwrapApiResponse(
      await apiClient.PATCH('/comment/{commentId}', {
        params: { path: { commentId } },
        body: request,
      })
    );
  },

  async deleteComment(commentId: number): Promise<void> {
    await unwrapApiResponse(
      await apiClient.DELETE('/comment/{commentId}', {
        params: { path: { commentId } },
      })
    );
  },
};

export { commentsApi };
