package responses

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"

	"ticket-system-api/dto"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"gorm.io/gorm"
)

type ResponseBody struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   *ErrorBody  `json:"error,omitempty"`
}

type ErrorBody struct {
	Code    string      `json:"code"`
	Message string      `json:"message"`
	Status  int         `json:"status"`
	Details interface{} `json:"details,omitempty"`
}

type FieldError struct {
	Field   string `json:"field"`
	Rule    string `json:"rule,omitempty"`
	Message string `json:"message"`
}

var ERR = map[string]error{
	"ERR_TRQ": errors.New("title is required"),
	"ERR_TOF": gorm.ErrRecordNotFound,
	"ERR_FBD": errors.New("forbidden"),
	"ERR_SRQ": errors.New("status id is required"),
	"ERR_401": gorm.ErrRecordNotFound,
	"ERR_402": errors.New("forbidden"),
	"ERR_403": errors.New("bad request"),
}

func ErrorNotFound(c *gin.Context, message string) {
	c.JSON(http.StatusNotFound, dto.ErrorResponse{
		Success: true,
		Code:    "TICKET_NOT_FOUND",
		Message: message,
		Error:   ErrCode["TICKET_NOT_FOUND"],
	})
}

func ErrorInputFormat(c *gin.Context, message string) {
	c.JSON(http.StatusBadRequest, dto.ErrorResponse{
		Success: true,
		Code:    "INPUT_FORMAT_ERROR",
		Message: message,
		Error:   ErrCode["INPUT_FORMAT_ERROR"],
	})
}

func ErrorCannotClosedAgain(c *gin.Context, message string) {
	c.JSON(http.StatusBadRequest, dto.ErrorResponse{
		Success: true,
		Code:    "CANNOT_CLOSED_AGAIN",
		Message: message,
		Error:   ErrCode["CANNOT_CLOSED_AGAIN"],
	})
}

func ErrorForbidden(c *gin.Context, message string) {
	c.JSON(http.StatusForbidden, dto.ErrorResponse{
		Success: true,
		Code:    "FORBIDDEN",
		Message: message,
		Error:   ErrCode["FORBIDDEN"],
	})
}

func Error(c *gin.Context, code string, message string, err error) {
	status := http.StatusInternalServerError
	if err != nil {
		switch err {
		case gorm.ErrRecordNotFound:
			status = http.StatusNotFound
		case gorm.ErrInvalidData:
			status = http.StatusBadRequest
		case gorm.ErrInvalidTransaction:
			status = http.StatusBadRequest
		default:
			status = http.StatusInternalServerError
		}
	}
	respondError(c, status, code, message, nil)
}

func BadRequest(c *gin.Context, message string) {
	respondError(c, http.StatusBadRequest, "BAD_REQUEST", message, nil)
}

func Unauthorized(c *gin.Context, message string) {
	respondError(c, http.StatusUnauthorized, "UNAUTHORIZED", message, nil)
}

func Forbidden(c *gin.Context, message string) {
	respondError(c, http.StatusForbidden, "FORBIDDEN", message, nil)
}

func NotFound(c *gin.Context, message string) {
	respondError(c, http.StatusNotFound, "NOT_FOUND", message, nil)
}

func ValidationError(c *gin.Context, err error) {
	respondError(c, http.StatusBadRequest, "VALIDATION_ERROR", "request validation failed", validationDetails(err))
}

func InternalError(c *gin.Context) {
	respondError(c, http.StatusInternalServerError, "INTERNAL_ERROR", "internal server error", nil)
}

func NoDataFound(c *gin.Context) {
	Success(c, SuccessCode["SUCCESS"], "success", []interface{}{})
}

func respondError(c *gin.Context, status int, code string, message string, details interface{}) {
	c.JSON(status, ResponseBody{
		Success: true,
		Error: &ErrorBody{
			Code:    code,
			Message: message,
			Status:  status,
			Details: details,
		},
	})
}

func validationDetails(err error) []FieldError {
	var validationErrors validator.ValidationErrors
	if errors.As(err, &validationErrors) {
		details := make([]FieldError, 0, len(validationErrors))
		for _, fieldError := range validationErrors {
			field := toLowerCamel(fieldError.Field())
			details = append(details, FieldError{
				Field:   field,
				Rule:    fieldError.Tag(),
				Message: validationMessage(field, fieldError),
			})
		}
		return details
	}

	var syntaxError *json.SyntaxError
	if errors.As(err, &syntaxError) {
		return []FieldError{{Field: "body", Message: "request body contains malformed JSON"}}
	}

	var unmarshalTypeError *json.UnmarshalTypeError
	if errors.As(err, &unmarshalTypeError) {
		field := toLowerCamel(unmarshalTypeError.Field)
		if field == "" {
			field = "body"
		}
		return []FieldError{{Field: field, Message: "invalid value type"}}
	}

	if errors.Is(err, io.EOF) {
		return []FieldError{{Field: "body", Message: "request body is required"}}
	}

	return []FieldError{{Field: "body", Message: "invalid request body"}}
}

func validationMessage(field string, fieldError validator.FieldError) string {
	switch fieldError.Tag() {
	case "required":
		return field + " is required"
	case "email":
		return field + " must be a valid email"
	case "min":
		return field + " must be at least " + fieldError.Param() + " characters"
	default:
		return field + " is invalid"
	}
}

func toLowerCamel(value string) string {
	if value == "" {
		return value
	}
	if len(value) == 1 {
		return strings.ToLower(value)
	}
	return strings.ToLower(value[:1]) + value[1:]
}