package domain

import (
	"time"
)

type Comment struct {
	ID           int64     `json:"id"`
	ReviewPatchID int64    `json:"reviewPatchId"`
	AuthorID     int64     `json:"authorId"`
	HunkIndex    int       `json:"hunkIndex"` //fromLine
	LineIndex    int       `json:"lineIndex"` //toLine
	//fromChar
	//toChar
	Text         string    `json:"text"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type CreateComment struct {
	ReviewPatchID int64  `json:"reviewPatchId"`
	AuthorID      int64  `json:"authorId"`
	HunkIndex     int    `json:"hunkIndex"`
	LineIndex     int    `json:"lineIndex"`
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
	HunkIndex    int       `json:"hunkIndex"`
	LineIndex    int       `json:"lineIndex"`
	Text         string    `json:"text"`
	CreatedAt    time.Time `json:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt"`
}