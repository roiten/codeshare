import type { components } from '@api/schema';

type CreateCommentRequest = components['schemas']['CreateCommentRequest'];
type UpdateCommentRequest = components['schemas']['UpdateCommentRequest'];
type CommentResponse = components['schemas']['CommentResponse'];

export type {
  CreateCommentRequest,
  UpdateCommentRequest,
  CommentResponse,
};
