package domain

import (
	"context"
	"time"
)

type ReviewRequest struct {
    ID           int64   `json:"id"`             
    Title        string `json:"title"`        
    RepositoryID int64   `json:"repositoryId"` 
    AssigneeID   int64   `json:"assigneeId"`  
	AuthorID string `json:"authorId"`
}

func NewReviewRequest(id int64, title string, assignedId int64, repositoryId int64, authorId string) ReviewRequest {
	return ReviewRequest{
		ID:           id,
		Title: title,
		RepositoryID: repositoryId,
		AssigneeID: assignedId,
		AuthorID: authorId,
	}
}

type ReviewStorage interface {
	NewReviewRequest(ctx context.Context, review ReviewRequest) error
}

type ReviewResponse struct {
    ID           int64   `json:"id"`             
    Title        string `json:"title"`        
    RepositoryID int64   `json:"repositoryId"` 
    AssigneeID   int64   `json:"assigneeId"`  
	AuthorID string `json:"authorId"`
	Status string `json:"status"`
	CreatedAt time.Time `json:"createdAt"`
}