package routes

import (
	"ticket-system-api/configs"
	"ticket-system-api/middleware"

	tickethandler "ticket-system-api/internal/ticket/handler"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	ticketusecase "ticket-system-api/internal/ticket/usecase"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func RegisterTicketRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	repository := ticketrepo.NewRepository(db)
	usecase := ticketusecase.NewUsecase(repository)
	handler := tickethandler.NewHandler(usecase)

	ticket := router.Group("/ticket")
	ticket.Use(middleware.AuthMiddleware(env.JWTSecret))

	ticket.POST("/", handler.Create)
	ticket.GET("/", handler.List)                               // only admin and superadmin can access all tickets
	ticket.GET("/my", handler.GetMyTickets)                   // get all my tickets have been sent
	ticket.GET("/:id", handler.Get)                            // access by id -> user_id = id user, admin, superadmin
	ticket.PUT("/:id", handler.Update)                          // update by id -> user_id = id user, admin, superadmin
	ticket.DELETE("/:id", handler.Delete)                        // delete by id -> only admin, superadmin
}

func UpdateStatus(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	repository := ticketrepo.NewRepository(db)
	usecase := ticketusecase.NewUsecase(repository)
	handler := tickethandler.NewHandler(usecase)

	ticket := router.Group("/ticket")
	ticket.Use(middleware.AuthMiddleware(env.JWTSecret))

	ticket.PUT("/:id/status", handler.Update)
}
