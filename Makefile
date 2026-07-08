DB_USER=roiten
DB_PASSWORD=12345Q
DB_HOST=localhost
DB_PORT=5432
DB_NAME=codeshare

DB_URL=postgres://$(DB_USER):$(DB_PASSWORD)@$(DB_HOST):$(DB_PORT)/$(DB_NAME)?sslmode=disable

.PHONY: test lint lint-install migrate-up migrate-down

test:
	go test ./...

lint:
	golangci-lint run ./...

lint-install:
	go install github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest

migrate-up:
	migrate.exe -path ./migrations -database "$(DB_URL)" up

migrate-down:
	migrate.exe -path ./migrations -database "$(DB_URL)" down 1
