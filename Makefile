DB_USER=roiten
DB_PASSWORD=12345Q
DB_HOST=localhost
DB_PORT=5432
DB_NAME=codeshare

DB_URL=postgres://$(DB_USER):$(DB_PASSWORD)@$(DB_HOST):$(DB_PORT)/$(DB_NAME)?sslmode=disable

migrate-up:
	migrate.exe -path ./migrations -database "$(DB_URL)" up

migrate-down:
	migrate.exe -path ./migrations -database "$(DB_URL)" down 1