package review_repository

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"errors"
	"fmt"

	"github.com/lib/pq"
)

const postgresUniqueViolationCode = "23505"

func (rr *ReviewsRepository) CreateReview(ctx context.Context, review domain.ReviewRequest) (domain.ReviewRequest, error) {
	query := `
	INSERT INTO review_request (
		title,
		repository_id,
		assigned_user_id,
		author_id
	)
	VALUES ($1, $2, $3, $4)
	RETURNING id;
	`

	err := rr.db.QueryRowContext(
		ctx,
		query,
		review.Title,
		review.RepositoryID,
		review.AssigneeID,
		review.AuthorID,
	).Scan(&review.ID)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && string(pqErr.Code) == postgresUniqueViolationCode {
			return domain.ReviewRequest{}, app_errors.NewConflict("review already exists")
		}

		return domain.ReviewRequest{}, err
	}

	return review, nil
}

func (rr *ReviewsRepository) GetReviewById(ctx context.Context, reviewId int64) (domain.ReviewResponse, error) {
    query := `
        SELECT id, title, repository_id, assigned_user_id, author_id, status, created_at
        FROM review_request
        WHERE id = $1
    `

    var review domain.ReviewResponse
    err := rr.db.QueryRowContext(ctx, query, reviewId).Scan(
        &review.ID,
        &review.Title,
        &review.RepositoryID,
        &review.AssigneeID, 
		&review.AuthorID,
		&review.Status,
		&review.CreatedAt,
    )
    
    if err != nil {
        return domain.ReviewResponse{}, fmt.Errorf("failed to get review: %w", err)
    }
    
    return review, nil
}

func (rr *ReviewsRepository) AddPatchToReview(ctx context.Context, reviewPatch domain.ReviewPatch) error {
	query := `
	INSERT INTO review_patch (
		patch_hash,
		review_request_id
	)
	VALUES ($1, $2)
	RETURNING id;
	`

	err := rr.db.QueryRowContext(
		ctx,
		query,
		reviewPatch.PatchHash,
		reviewPatch.ReviewRequestId,
	).Scan(&reviewPatch.ReviewPatchId)

	if err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && string(pqErr.Code) == postgresUniqueViolationCode {
			return app_errors.NewConflict("review already exists")
		}

		return err
	}

	return nil
}

func (rr *ReviewsRepository) GetPatchesOnReview(ctx context.Context, reviewRequestId int64) ([]domain.ReviewPatch, error) {
    query := `
        SELECT id, patch_hash, review_request_id
        FROM review_patch
        WHERE review_request_id = $1
    `

    rows, err := rr.db.QueryContext(ctx, query, reviewRequestId)
    if err != nil {
        return nil, fmt.Errorf("failed to query review patches: %w", err)
    }
    defer rows.Close()

    var patches []domain.ReviewPatch
    for rows.Next() {
        var patch domain.ReviewPatch
        err := rows.Scan(
            &patch.ReviewPatchId,
            &patch.PatchHash,
            &patch.ReviewRequestId,
        )
        if err != nil {
            return nil, fmt.Errorf("failed to scan review patch: %w", err)
        }
        patches = append(patches, patch)
    }

    if err = rows.Err(); err != nil {
        return nil, fmt.Errorf("rows iteration error: %w", err)
    }

    return patches, nil
}

func (rr *ReviewsRepository) SetReviewStatus(ctx context.Context, reviewId int64, status string) error {
    query := `
        UPDATE review_request
        SET status = $1
        WHERE id = $2
    `

    result, err := rr.db.ExecContext(ctx, query, status, reviewId)
    if err != nil {
        return fmt.Errorf("failed to update review status: %w", err)
    }

    rowsAffected, err := result.RowsAffected()

	if rowsAffected == 0 {
        return fmt.Errorf("review with id %d not found", reviewId)
    }

    return nil
}

func (rr *ReviewsRepository) GetReviewsForReviewerById(ctx context.Context, reviewerId int64) ([]domain.ReviewResponse, error) {
    query := `
        SELECT id, title, repository_id, assigned_user_id, author_id, status, created_at
        FROM review_request
        WHERE assigned_user_id = $1
        ORDER BY created_at DESC
    `

    rows, err := rr.db.QueryContext(ctx, query, reviewerId)
    if err != nil {
        return nil, fmt.Errorf("failed to query reviews: %w", err)
    }
    defer rows.Close()

    var reviews []domain.ReviewResponse
    for rows.Next() {
        var review domain.ReviewResponse
        err := rows.Scan(
            &review.ID,
            &review.Title,
            &review.RepositoryID,
            &review.AssigneeID,
            &review.AuthorID,
            &review.Status,
            &review.CreatedAt,
        )
        if err != nil {
            return nil, fmt.Errorf("failed to scan review: %w", err)
        }
        reviews = append(reviews, review)
    }

    if err = rows.Err(); err != nil {
        return nil, fmt.Errorf("rows iteration error: %w", err)
    }

    return reviews, nil
}

func (rr *ReviewsRepository) GetReviewsForAuthorById(ctx context.Context, userId int64) ([]domain.ReviewResponse, error) {
    query := `
        SELECT id, title, repository_id, assigned_user_id, author_id, status, created_at
        FROM review_request
        WHERE author_id = $1
        ORDER BY created_at DESC
    `

    rows, err := rr.db.QueryContext(ctx, query, userId)
    if err != nil {
        return nil, fmt.Errorf("failed to query reviews: %w", err)
    }
    defer rows.Close()

    var reviews []domain.ReviewResponse
    for rows.Next() {
        var review domain.ReviewResponse
        err := rows.Scan(
            &review.ID,
            &review.Title,
            &review.RepositoryID,
            &review.AssigneeID,
            &review.AuthorID,
            &review.Status,
            &review.CreatedAt,
        )
        if err != nil {
            return nil, fmt.Errorf("failed to scan review: %w", err)
        }
        reviews = append(reviews, review)
    }

    if err = rows.Err(); err != nil {
        return nil, fmt.Errorf("rows iteration error: %w", err)
    }

    return reviews, nil
}