package patches_repository

import "database/sql"

type Repository struct {
	db *sql.DB
}

func NewProjectsRepository(db *sql.DB) *Repository {
	return &Repository{
		db: db,
	}
}
