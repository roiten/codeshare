package domain

type Repository struct {
	ID        int64 `json:"id"`
	URL       string `json:"url"`
	CacheName string `json:"cacheName"`
	OwnerID   int64 `json:"ownerId"`
	Status    string `json:"status"`
}

type Channel struct {
	Name     string `json:"name"`
	IsActive bool   `json:"isActive"`
}

type ChangeRepositoryAccessRequest struct {
	RepositoryID int64  `json:"repositoryId"`
	UserID       int64  `json:"userId"`
	AccessLevel  string `json:"accessLevel"`
}

type RepositoryWithAccess struct {
	Repository
	AccessLevel string `json:"accessLevel"`
}

type GetRepositoryUsersResponse struct {
	UserID      int64  `json:"userId"`
	Email       string `json:"email"`
	AccessLevel string `json:"accessLevel"`
}
