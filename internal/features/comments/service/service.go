package comments_service

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	comments_repository "codeshare/internal/features/comments/repository"
	users_repository_postgres "codeshare/internal/features/users/repository/postgres"
	"context"
	"fmt"
)

type CommentsService struct {
	repo      *comments_repository.CommentsRepository
	userRepo  *users_repository_postgres.UsersRepository
}

func NewCommentsService(
	repo *comments_repository.CommentsRepository,
	userRepo *users_repository_postgres.UsersRepository,
) *CommentsService {
	return &CommentsService{
		repo:     repo,
		userRepo: userRepo,
	}
}

func (s *CommentsService) CreateComment(ctx context.Context, req domain.CreateComment) (domain.CommentResponse, error) {
	comment, err := s.repo.Create(ctx, req)
	if err != nil {
		return domain.CommentResponse{}, fmt.Errorf("create comment: %w", err)
	}

	user, err := s.userRepo.GetUserByID(ctx, int64(comment.AuthorID))
	if err != nil {
		return domain.CommentResponse{}, fmt.Errorf("get user: %w", err)
	}

	return domain.CommentResponse{
		ID:            comment.ID,
		ReviewPatchID: comment.ReviewPatchID,
		AuthorID:      comment.AuthorID,
		AuthorEmail:   user.Email,
		FromLine:     comment.FromLine,
		ToLine:     comment.ToLine,
		FromChar:     comment.FromChar,
		ToChar:     comment.ToChar,
		Text:          comment.Text,
		CreatedAt:     comment.CreatedAt,
		UpdatedAt:     comment.UpdatedAt,
	}, nil
}

func (s *CommentsService) GetCommentsByReviewID(ctx context.Context, reviewID int64) ([]domain.CommentResponse, error) {
	comments, err := s.repo.GetByReviewID(ctx, reviewID)
	if err != nil {
		return nil, fmt.Errorf("get comments by review id: %w", err)
	}

	responses := make([]domain.CommentResponse, 0, len(comments))
	for _, comment := range comments {
		user, err := s.userRepo.GetUserByID(ctx, int64(comment.AuthorID))
		if err != nil {
			continue // конечно лучше возвращать ошибку, но лучше пропустить комментарий без автора
		}

		responses = append(responses, domain.CommentResponse{
			ID:            comment.ID,
			ReviewPatchID: comment.ReviewPatchID,
			AuthorID:      comment.AuthorID,
			AuthorEmail:   user.Email,
			FromLine:     comment.FromLine,
			ToLine:     comment.ToLine,
			FromChar:     comment.FromChar,
			ToChar:     comment.ToChar,
			Text:          comment.Text,
			CreatedAt:     comment.CreatedAt,
			UpdatedAt:     comment.UpdatedAt,
		})
	}

	return responses, nil
}

func (s *CommentsService) GetCommentsByReviewPatchID(ctx context.Context, reviewPatchID int64) ([]domain.CommentResponse, error) {
	comments, err := s.repo.GetByReviewPatchID(ctx, reviewPatchID)
	if err != nil {
		return nil, fmt.Errorf("get comments by review patch id: %w", err)
	}

	responses := make([]domain.CommentResponse, 0, len(comments))
	for _, comment := range comments {
		user, err := s.userRepo.GetUserByID(ctx, int64(comment.AuthorID))
		if err != nil {
			continue
		}

		responses = append(responses, domain.CommentResponse{
			ID:            comment.ID,
			ReviewPatchID: comment.ReviewPatchID,
			AuthorID:      comment.AuthorID,
			AuthorEmail:   user.Email,
			FromLine:     comment.FromLine,
			ToLine:     comment.ToLine,
			FromChar:   comment.FromChar,
			ToChar:     comment.ToChar,
			Text:          comment.Text,
			CreatedAt:     comment.CreatedAt,
			UpdatedAt:     comment.UpdatedAt,
		})
	}

	return responses, nil
}

func (s *CommentsService) UpdateComment(ctx context.Context, userID int64, req domain.UpdateComment) error {
	authorID, err := s.repo.GetAuthorID(ctx, req.ID)
	if err != nil {
		return fmt.Errorf("get author id: %w", err)
	}

	if authorID != userID {
		return app_errors.ErrUnauthorized
	}

	if err := s.repo.Update(ctx, req.ID, req.Text); err != nil {
		return fmt.Errorf("update comment: %w", err)
	}

	return nil
}

func (s *CommentsService) DeleteComment(ctx context.Context, userID int64, commentID int64) error {
	authorID, err := s.repo.GetAuthorID(ctx, commentID)
	if err != nil {
		return fmt.Errorf("get author id: %w", err)
	}

	if authorID != userID {
		return app_errors.ErrUnauthorized
	}

	if err := s.repo.Delete(ctx, commentID); err != nil {
		return fmt.Errorf("delete comment: %w", err)
	}

	return nil
}