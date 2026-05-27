package routes

import (
	"ticket-system-api/configs"
	todohandler "ticket-system-api/internal/todos/handler"
	todorepo "ticket-system-api/internal/todos/repository"
	todousecase "ticket-system-api/internal/todos/usecase"
	"ticket-system-api/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func RegisterTodoRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	repository := todorepo.NewRepository(db)
	usecase := todousecase.NewUsecase(repository)
	handler := todohandler.NewHandler(usecase)

	todos := router.Group("/todos")
	todos.Use(middleware.UserAuthMiddleware(env.JWTSecret))

	todos.GET("", handler.List)
	todos.GET("/:todoId", handler.Get)
	todos.POST("", handler.Create)
	todos.PUT("/:todoId", handler.Update)
	todos.DELETE("/:todoId", handler.Delete)
}
