package main

import (
	"log"

	"ticket-system-api/configs"
	"ticket-system-api/middleware"
	"ticket-system-api/models"
	"ticket-system-api/routes"

	"github.com/gin-gonic/gin"
)

func main() {
	env := configs.LoadEnv()

	db, err := configs.ConnectDB(env)
	if err != nil {
		log.Fatalf("connect database failed: %v", err)
	}

	if env.RecreateDB {
		if err := db.Migrator().DropTable(
			&models.TicketAttachments{},
			&models.TicketReplies{},
			&models.History{},
			&models.Tickets{},
			&models.Todo{},
			&models.User{},
			&models.Role{},
			&models.Priorities{},
			&models.TicketStatuses{},
			&models.Categories{},
		); err != nil {
			log.Fatalf("drop tables failed: %v", err)
		}
	}

	if err := db.AutoMigrate(&models.Role{}, &models.User{}, &models.Todo{}, &models.Categories{}, &models.TicketStatuses{}, &models.Priorities{}, &models.Tickets{}, &models.History{}, &models.TicketReplies{}, &models.TicketAttachments{}); err != nil {
		log.Fatalf("auto migrate failed: %v", err)
	}

	defaultRoles := []models.Role{
		{RoleName: "user"},
		{RoleName: "admin"},
		{RoleName: "superadmin"},
	}
	if err := db.FirstOrCreate(&defaultRoles[0], models.Role{RoleName: defaultRoles[0].RoleName}).Error; err != nil {
		log.Fatalf("seed role user failed: %v", err)
	}
	if err := db.FirstOrCreate(&defaultRoles[1], models.Role{RoleName: defaultRoles[1].RoleName}).Error; err != nil {
		log.Fatalf("seed role admin failed: %v", err)
	}
	if err := db.FirstOrCreate(&defaultRoles[2], models.Role{RoleName: defaultRoles[2].RoleName}).Error; err != nil {
		log.Fatalf("seed role superadmin failed: %v", err)
	}

	router := gin.Default()
	router.Use(middleware.RequestID())
	router.Use(middleware.GlobalRateLimit(env))

	routes.RegisterAuthRoutes(router, db, env)
	routes.RegisterTodoRoutes(router, db, env)
	routes.RegisterUploadRoutes(router, env)
	routes.RegisterTicketRoutes(router, db, env)
	
	// Private Route to give admin access to user
	privateAdmin := router.Group("/admin")
	privateAdmin.Use(middleware.AuthMiddleware(env.JWTSecret))
	privateAdmin.Use(middleware.IsAdminOrSuperadmin())
	privateAdmin.POST("/give-admin-access", handler.GiveAdminAccess)


	if err := router.Run(":" + env.AppPort); err != nil {
		log.Fatalf("server stopped: %v", err)
	}
}
