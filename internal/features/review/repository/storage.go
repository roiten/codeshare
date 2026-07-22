package review_repository

import "database/sql"

type ReviewsRepository struct {
	db *sql.DB
}

func NewReviewsRepository(db *sql.DB) *ReviewsRepository {
	return &ReviewsRepository{
		db: db,
	}
}
