package review_service

import (
	"codeshare/internal/app/domain"
	"context"
)

type ReviewStorage struct {
	repo ReviewRepository
}

func NewReviewStorage(repo ReviewRepository) *ReviewStorage {
	return &ReviewStorage{
		repo: repo,
	}
}

func (rs *ReviewStorage) CreateReview(ctx context.Context, review domain.ReviewRequest) (domain.ReviewRequest, error) {
	return rs.repo.CreateReview(ctx, review)
}
	

func (rs *ReviewStorage) GetReviewById(ctx context.Context, reviewId int64) (domain.ReviewResponse, error) {
	return rs.repo.GetReviewById(ctx, reviewId)
}

func (rs *ReviewStorage) AddPatchToReview(ctx context.Context, reviewPatch domain.ReviewPatch) error {
	return rs.repo.AddPatchToReview(ctx, reviewPatch)
}

func (rr *ReviewStorage) GetPatchesOnReview(ctx context.Context, reviewRequestId int64) ([]domain.ReviewPatch, error) {
	return rr.repo.GetPatchesOnReview(ctx, reviewRequestId)
}

func (rr *ReviewStorage) SetReviewStatus(ctx context.Context, reviewId int64, status string) error {
	return rr.repo.SetReviewStatus(ctx, reviewId, status)
}

func (rr *ReviewStorage) GetReviewsForReviewerById(ctx context.Context, reviewerId int64) ([]domain.ReviewResponse, error) {
	return rr.repo.GetReviewsForReviewerById(ctx, reviewerId)
}
	
func (rr *ReviewStorage) GetMyReviews(ctx context.Context, userId int64) ([]domain.ReviewResponse, error) {
	return rr.repo.GetReviewsForAuthorById(ctx, userId)
}

type ReviewRepository interface {
	CreateReview(ctx context.Context, review domain.ReviewRequest) (domain.ReviewRequest, error)
	GetReviewById(ctx context.Context, reviewId int64) (domain.ReviewResponse, error)
	AddPatchToReview(ctx context.Context, reviewPatch domain.ReviewPatch) error
	GetPatchesOnReview(ctx context.Context, reviewRequestId int64) ([]domain.ReviewPatch, error)
	SetReviewStatus(ctx context.Context, reviewId int64, status string) error
	GetReviewsForReviewerById(ctx context.Context, reviewerId int64) ([]domain.ReviewResponse, error)
	GetReviewsForAuthorById(ctx context.Context, userId int64) ([]domain.ReviewResponse, error)
}