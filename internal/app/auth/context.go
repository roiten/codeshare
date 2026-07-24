package auth

import (
	"context"
	"fmt"

	app_errors "codeshare/internal/app/errors"
)

type contextKey string

const userIDContextKey contextKey = "auth_user_id"

func ContextWithUserID(ctx context.Context, userID int64) context.Context {
    return context.WithValue(ctx, userIDContextKey, userID)
}

func UserIDFromContext(ctx context.Context) (int64, error) {
	userID, ok := ctx.Value(userIDContextKey).(int64)
	if !ok || userID == 0 {
		return 0, fmt.Errorf("user id not found in context: %w", app_errors.ErrUnauthorized)
	}

	return userID, nil
}
