package domain

type Repository struct {
	ID        int
	RemoteUrl string
	CacheKey  string
}

func NewRepository(id int, url, cache string) Repository {
	return Repository{
		ID:        id,
		RemoteUrl: url,
		CacheKey:  cache,
	}
}
