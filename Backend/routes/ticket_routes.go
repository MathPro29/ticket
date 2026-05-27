package routes

import (
	"ticket-system-api/configs"
	"ticket-system-api/middleware"

	tickethandler "ticket-system-api/internal/ticket/handler"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	ticketusecase "ticket-system-api/internal/ticket/usecase"
	uploadusecase "ticket-system-api/internal/uploads/usecase"

	historyhandler "ticket-system-api/internal/history/handler"
	historyrepo "ticket-system-api/internal/history/repository"
	historyusecase "ticket-system-api/internal/history/usecase"

	dashboardhandler "ticket-system-api/internal/dashboard/handler"
	dashrepo "ticket-system-api/internal/dashboard/repository"
	dashboardusecase "ticket-system-api/internal/dashboard/usecase"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func TicketRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	uploader := newUploader(env)
	uploadUsecase := uploadusecase.NewUsecase(uploader)

	repository := ticketrepo.NewRepository(db)
	usecase := ticketusecase.NewUsecase(repository, uploadUsecase)
	handler := tickethandler.NewHandler(usecase)

	histRepository := historyrepo.NewRepository(db)
	histUsecase := historyusecase.NewUsecase(histRepository, uploadUsecase)
	histHandler := historyhandler.NewHandler(histUsecase)

	dashRepository := dashrepo.NewRepository(db)
	dashUsecase := dashboardusecase.NewUsecase(dashRepository)
	dashHandler := dashboardhandler.NewHandler(dashUsecase)

	ticket := router.Group("/ticket")
	ticket.Use(middleware.UserAuthMiddleware(env.JWTSecret))

	userTicket := ticket.Group("/my")
	userTicket.Use(middleware.RequireUserOnly())
	userTicket.POST("/", handler.Create)
	userTicket.GET("/", handler.GetMyTickets)
	userTicket.GET("/dashboard", dashHandler.UserDashboard)
	userTicket.GET("/:id", handler.Get)
	userTicket.PUT("/:id", handler.Update)
	// Search by ticket number for user
	userTicket.GET("/search", handler.SearchMyTicketsNumber)
	// Ticket history (chat) routes for user
	userTicket.GET("/:id/history", histHandler.GetHistory)
	userTicket.POST("/:id/history", histHandler.AddMessage)

	adminTicket := ticket.Group("/admin")
	adminTicket.Use(middleware.RequireAdminOrSuperadmin())
	adminTicket.GET("/", handler.List)
	adminTicket.GET("/:id", handler.Get)
	adminTicket.POST("/", handler.Create)
	adminTicket.PUT("/:id", handler.Update)
	adminTicket.DELETE("/:id", handler.Delete)
	// Search by ticket number for admin
	adminTicket.GET("/search", handler.SearchMyTicketsNumber)
	// Bulk update ticket status
	adminTicket.PUT("/bulk-update-status", handler.BulkUpdateStatusRequest)
	// Ticket history (chat) routes for admin
	adminTicket.GET("/:id/history", histHandler.GetHistory)
	adminTicket.POST("/:id/history", histHandler.AddMessage)
}
