package domain

type User struct {
	ID           int64
	Email        string
	PasswordHash string
}

func NewUser(id int64, email, passwordHash string) User {
	return User{
		ID:           id,
		Email:        email,
		PasswordHash: passwordHash,
	}
}

func NewUserUninit(email, passwordHash string) User {
	return NewUser(UninitID, email, passwordHash)
}
