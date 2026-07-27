package domain

type Repository struct {
	ID        int64
	URL       string
	CacheName string
	OwnerID   int64
	Status    string
}

type Channel struct {
	Name     string `json:"name"`
	IsActive bool   `json:"is_active"`
}

type ChangeRepositoryAccessRequest struct {
	RepositoryID int64  `json:"repository_id"`
	ActorID      int64  `json:"actor_id"`
	UserID       int64  `json:"user_id"`
	AccessLevel  string `json:"access_level"`
}

type RepositoryWithAccess struct {
	Repository
	AccessLevel string `json:"access_level"`
}

type GetRepositoryUsersResponse struct {
	UserID      int64  `json:"user_id"`
	Email       string `json:"email"`
	AccessLevel string `json:"access_level"`
}
