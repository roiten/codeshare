package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
	"time"

	app_errors "codeshare/internal/app/errors"
)

type TokenManager struct {
	secret []byte
	ttl    time.Duration
}

type Claims struct {
	UserID    int
	ExpiresAt time.Time
}

type jwtHeader struct {
	Alg string `json:"alg"`
	Typ string `json:"typ"`
}

type jwtClaims struct {
	Subject   string `json:"sub"`
	ExpiresAt int64  `json:"exp"`
	IssuedAt  int64  `json:"iat"`
}

func NewTokenManager(config Config) *TokenManager {
	return &TokenManager{
		secret: []byte(config.JWTSecret),
		ttl:    config.AccessTokenTTL,
	}
}

func (m *TokenManager) NewAccessToken(userID int64) (string, error) {
	now := time.Now().UTC()
	claims := jwtClaims{
		Subject:   strconv.FormatInt(userID, 10),
		IssuedAt:  now.Unix(),
		ExpiresAt: now.Add(m.ttl).Unix(),
	}

	headerPart, err := encodeJSON(jwtHeader{Alg: "HS256", Typ: "JWT"})
	if err != nil {
		return "", err
	}

	claimsPart, err := encodeJSON(claims)
	if err != nil {
		return "", err
	}

	unsigned := headerPart + "." + claimsPart
	signature := m.sign(unsigned)

	return unsigned + "." + signature, nil
}

func (m *TokenManager) ParseAccessToken(token string) (Claims, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return Claims{}, fmt.Errorf("invalid token format: %w", app_errors.ErrUnauthorized)
	}

	unsigned := parts[0] + "." + parts[1]
	expectedSignature := m.sign(unsigned)
	if !hmac.Equal([]byte(expectedSignature), []byte(parts[2])) {
		return Claims{}, fmt.Errorf("invalid token signature: %w", app_errors.ErrUnauthorized)
	}

	var header jwtHeader
	if err := decodeJSON(parts[0], &header); err != nil {
		return Claims{}, fmt.Errorf("decode token header: %w", app_errors.ErrUnauthorized)
	}
	if header.Alg != "HS256" || header.Typ != "JWT" {
		return Claims{}, fmt.Errorf("unsupported token header: %w", app_errors.ErrUnauthorized)
	}

	var payload jwtClaims
	if err := decodeJSON(parts[1], &payload); err != nil {
		return Claims{}, fmt.Errorf("decode token claims: %w", app_errors.ErrUnauthorized)
	}

	userID, err := strconv.Atoi(payload.Subject)
	if err != nil || userID == 0 {
		return Claims{}, fmt.Errorf("invalid token subject: %w", app_errors.ErrUnauthorized)
	}

	expiresAt := time.Unix(payload.ExpiresAt, 0).UTC()
	if !time.Now().UTC().Before(expiresAt) {
		return Claims{}, fmt.Errorf("token expired: %w", app_errors.ErrUnauthorized)
	}

	return Claims{
		UserID:    userID,
		ExpiresAt: expiresAt,
	}, nil
}

func (m *TokenManager) sign(unsigned string) string {
	mac := hmac.New(sha256.New, m.secret)
	mac.Write([]byte(unsigned))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func encodeJSON(value any) (string, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return "", err
	}

	return base64.RawURLEncoding.EncodeToString(data), nil
}

func decodeJSON(part string, value any) error {
	data, err := base64.RawURLEncoding.DecodeString(part)
	if err != nil {
		return err
	}

	return json.Unmarshal(data, value)
}
