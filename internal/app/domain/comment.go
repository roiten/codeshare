package domain

import (
	"time"
)

type Comment struct {
	ID           int64     `json:"id"`
	ReviewPatchID int64    `json:"reviewPatchId"`
	AuthorID     int64     `json:"authorId"`
	FromLine    int       `json:"fromLine"`
	ToLine    int       `json:"toLine"`
	FromChar int `json:"fromChar"`
	ToChar  int  `json:"toChar"`
	Text         string    `json:"text"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type CreateComment struct {
	ReviewPatchID int64  `json:"reviewPatchId"`
	AuthorID      int64  `json:"authorId"`
	FromLine    int       `json:"fromLine"`
	ToLine    int       `json:"toLine"`
	FromChar int `json:"fromChar"`
	ToChar  int  `json:"toChar"`
	Text          string `json:"text"`
}

type UpdateComment struct {
	ID   int64  `json:"id"`
	Text string `json:"text"`
}

type CommentResponse struct {
	ID           int64     `json:"id"`
	ReviewPatchID int64    `json:"reviewPatchId"`
	AuthorID     int64     `json:"authorId"`
	AuthorEmail  string    `json:"authorEmail"`
	FromLine    int       `json:"fromLine"`
	ToLine    int       `json:"toLine"`
	FromChar int `json:"fromChar"`
	ToChar  int  `json:"toChar"`
	Text         string    `json:"text"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}