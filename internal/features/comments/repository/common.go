package comments_repository

import (
	"codeshare/internal/app/domain"
	app_errors "codeshare/internal/app/errors"
	"context"
	"database/sql"
	"errors"
	"fmt"
)

func (r *CommentsRepository) Create(ctx context.Context, comment domain.CreateComment) (domain.Comment, error) {
	query := `
		INSERT INTO review_comment (
			review_patch_id,
			author_id,
			from_line,
			to_line,
			from_char,
			to_char,
			text
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, created_at, updated_at
	`

	var created domain.Comment
	err := r.db.QueryRowContext(
		ctx,
		query,
		comment.ReviewPatchID,
		comment.AuthorID,
		comment.FromLine,
		comment.ToLine,
		comment.FromChar,
		comment.ToChar,
		comment.Text,
	).Scan(
		&created.ID,
		&created.CreatedAt,
		&created.UpdatedAt,
	)

	if err != nil {
		return domain.Comment{}, fmt.Errorf("failed to create comment: %w", err)
	}

	created.ReviewPatchID = comment.ReviewPatchID
	created.AuthorID = comment.AuthorID
	created.FromLine = comment.FromLine
	created.ToLine = comment.ToLine
	created.FromChar = comment.FromChar
	created.ToChar = comment.ToChar
	created.Text = comment.Text

	return created, nil
}

func (r *CommentsRepository) GetByReviewPatchID(ctx context.Context, reviewPatchID int64) ([]domain.Comment, error) {
	query := `
		SELECT 
			id,
			review_patch_id,
			author_id,
			from_line,
			to_line,
			from_char,
			to_char,
			text,
			created_at,
			updated_at
		FROM review_comment
		WHERE review_patch_id = $1
		ORDER BY created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, reviewPatchID)
	if err != nil {
		return nil, fmt.Errorf("failed to query comments: %w", err)
	}
	defer rows.Close()

	var comments []domain.Comment
	for rows.Next() {
		var comment domain.Comment
		err := rows.Scan(
			&comment.ID,
			&comment.ReviewPatchID,
			&comment.AuthorID,
			&comment.FromLine,
			&comment.ToLine,
			&comment.FromChar,
			&comment.ToChar,
			&comment.Text,
			&comment.CreatedAt,
			&comment.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan comment: %w", err)
		}
		comments = append(comments, comment)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("rows iteration error: %w", err)
	}

	return comments, nil
}

func (r *CommentsRepository) GetByReviewID(ctx context.Context, reviewID int64) ([]domain.Comment, error) {
	query := `
		SELECT 
			c.id,
			c.review_patch_id,
			c.author_id,
			c.from_line,
			c.to_line,
			c.from_char,
			c.to_char,
			c.text,
			c.created_at,
			c.updated_at
		FROM review_comment c
		INNER JOIN review_patch rp ON rp.id = c.review_patch_id
		WHERE rp.review_request_id = $1
		ORDER BY c.created_at ASC
	`

	rows, err := r.db.QueryContext(ctx, query, reviewID)
	if err != nil {
		return nil, fmt.Errorf("failed to query comments: %w", err)
	}
	defer rows.Close()

	var comments []domain.Comment
	for rows.Next() {
		var comment domain.Comment
		err := rows.Scan(
			&comment.ID,
			&comment.ReviewPatchID,
			&comment.AuthorID,
			&comment.FromLine,
			&comment.ToLine,
			&comment.FromChar,
			&comment.ToChar,
			&comment.Text,
			&comment.CreatedAt,
			&comment.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan comment: %w", err)
		}
		comments = append(comments, comment)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("rows iteration error: %w", err)
	}

	return comments, nil
}

func (r *CommentsRepository) Update(ctx context.Context, id int64, text string) error {
	query := `
		UPDATE review_comment
		SET text = $1, updated_at = NOW()
		WHERE id = $2
	`

	result, err := r.db.ExecContext(ctx, query, text, id)
	if err != nil {
		return fmt.Errorf("failed to update comment: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return app_errors.ErrNotFound
	}

	return nil
}

func (r *CommentsRepository) Delete(ctx context.Context, id int64) error {
	query := `DELETE FROM review_comment WHERE id = $1`

	result, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete comment: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return app_errors.ErrNotFound
	}

	return nil
}

func (r *CommentsRepository) GetAuthorID(ctx context.Context, commentID int64) (int64, error) {
	query := `SELECT author_id FROM review_comment WHERE id = $1`

	var authorID int64
	err := r.db.QueryRowContext(ctx, query, commentID).Scan(&authorID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return 0, app_errors.ErrNotFound
		}
		return 0, fmt.Errorf("failed to get author_id: %w", err)
	}

	return authorID, nil
}

func (r *CommentsRepository) GetCommentWithUser(ctx context.Context, commentID int64) (domain.CommentResponse, error) {
	query := `
		SELECT 
			c.id,
			c.review_patch_id,
			c.author_id,
			u.email,
			c.from_line,
			c.to_line,
			c.from_char,
			c.to_char,
			c.text,
			c.created_at,
			c.updated_at
		FROM review_comment c
		JOIN "user" u ON u.id = c.author_id
		WHERE c.id = $1
	`

	var response domain.CommentResponse
	err := r.db.QueryRowContext(ctx, query, commentID).Scan(
		&response.ID,
		&response.ReviewPatchID,
		&response.AuthorID,
		&response.AuthorEmail,
		&response.FromLine,
		&response.ToLine,
		&response.FromChar,
		&response.ToChar,
		&response.Text,
		&response.CreatedAt,
		&response.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return domain.CommentResponse{}, app_errors.ErrNotFound
		}
		return domain.CommentResponse{}, fmt.Errorf("failed to get comment with user: %w", err)
	}

	return response, nil
}