package routes

import (
	"ticket-system-api/configs"
	tickethandler "ticket-system-api/internal/ticket/handler"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	ticketusecase "ticket-system-api/internal/ticket/usecase"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func UpdateStatus(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	uploader := newUploader(env)
	uploadUsecase := uploadusecase.NewUsecase(uploader)

	repository := ticketrepo.NewRepository(db)
	usecase := ticketusecase.NewUsecase(repository, uploadUsecase)
	handler := tickethandler.NewHandler(usecase)

	ticket := router.Group("/ticket")
	ticket.Use(middleware.UserAuthMiddleware(env.JWTSecret))

	userTicket := ticket.Group("/my")
	userTicket.Use(middleware.RequireUserOnly())
	userTicket.PUT("/:id/status", handler.Update)

	adminTicket := ticket.Group("/admin")
	adminTicket.Use(middleware.AdminAuthMiddleware(env.AdminJWTSecret))
	adminTicket.PUT("/:id/status", handler.Update)
}
