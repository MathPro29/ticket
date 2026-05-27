package responses

import (
	"errors"
)

var ErrorUserCode = map[string]error{
	"EMAIL_ALREADY_EXISTS":  errors.New("email already exists"),
	"INVALID_CREDENTIAL":    errors.New("invalid email or password"),
	"USER_NOT_FOUND":        errors.New("user not found"),
	"INVALID_REFRESH_TOKEN": errors.New("invalid refresh token"),
	"FORBIDDEN":             errors.New("forbidden"),
}
