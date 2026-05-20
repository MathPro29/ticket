package middleware

import (
	"net/http"
	"strings"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
)

const (
	ContextUserID = "userId"
	ContextEmail  = "email"
	ContextRole   = "role"
	ContextRoleID = "roleId"
)

func AuthMiddleware(jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			utils.Unauthorized(c, "missing authorization header")
			c.Abort()
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			utils.Unauthorized(c, "invalid authorization header")
			c.Abort()
			return
		}

		claims, err := utils.ParseToken(parts[1], jwtSecret)
		if err != nil {
			utils.Unauthorized(c, "invalid token")
			c.Abort()
			return
		}
		if err := utils.RequireTokenType(claims, utils.TokenTypeAccess); err != nil {
			utils.Unauthorized(c, "access token is required")
			c.Abort()
			return
		}

		c.Set(ContextUserID, claims.UserID)
		c.Set(ContextEmail, claims.Email)
		c.Set(ContextRole, claims.Role)
		c.Set(ContextRoleID, claims.RoleID)
		c.Next()
	}
}

func CurrentUserID(c *gin.Context) (uint, bool) {
	value, ok := c.Get(ContextUserID)
	if !ok {
		return 0, false
	}
	userID, ok := value.(uint)
	return userID, ok
}

// admin and superadmin can access all tickets

func IsAdminOrSuperadmin(c *gin.Context) bool {
	role, ok := c.Get(ContextRole)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		c.Abort()
		return false
	}
	if toString(role) == "user" {
		c.Abort()
		return false
	}
	return toString(role) == "admin" || toString(role) == "superadmin"
}

// user can only access ticket which is created by him
func CanAccessTicket(c *gin.Context, ticketUserID uint) bool {
	if IsAdminOrSuperadmin(c) {
		return true
	}

	userID, ok := CurrentUserID(c)
	if !ok {
		return false
	}

	role, ok := c.Get(ContextRole)
	if !ok {
		return false
	}

	return toString(role) == "user" && userID == ticketUserID
}

func toString(value interface{}) string {
	str, _ := value.(string)
	return str
}
