package routes

import (
	"ticket-system-api/configs"
	authhandler "ticket-system-api/internal/auth/handler"
	authrepo "ticket-system-api/internal/auth/repository"
	authusecase "ticket-system-api/internal/auth/usecase"
	"ticket-system-api/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func AuthRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	repository := authrepo.NewRepository(db)
	usecase := authusecase.NewUsecase(
		repository,
		env.JWTSecret,
		env.AccessTokenExpireSeconds,
		env.RefreshTokenExpireSeconds,
	)
	handler := authhandler.NewHandler(usecase)

	// for user route
	auth := router.Group("/auth")
	auth.Use(middleware.AuthRateLimit(env))

	auth.POST("/register", handler.Register)
	auth.POST("/login", handler.Login)
	auth.POST("/refresh-token", handler.RefreshToken)
	auth.GET("/me", middleware.UserAuthMiddleware(env.JWTSecret), middleware.RequireUserOnly(), handler.Me)

}
