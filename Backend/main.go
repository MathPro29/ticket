package main

import (
	"log"
	"ticket-system-api/configs"
	"ticket-system-api/middleware"
	"ticket-system-api/migrate"

	"ticket-system-api/routes"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	env := configs.LoadEnv()

	db, err := configs.ConnectDB(env)
	if err != nil {
		log.Fatalf("connect database failed: %v", err)
	}
	// call migrate function
	migrate.Migrate(db, env)

	router := gin.Default()

	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	config.AllowCredentials = true
	router.Use(cors.New(config))

	router.Use(middleware.RequestID())
	router.Use(middleware.GlobalRateLimit(env))

	routes.AuthRoutes(router, db, env)
	routes.CategoryRoutes(router, db, env)
	routes.RegisterTodoRoutes(router, db, env)
	routes.RegisterUploadRoutes(router, db, env)
	routes.TicketRoutes(router, db, env)
	routes.UpdateStatus(router, db, env)

	// Admin Routes
	routes.AdminAuthRoutes(router, db, env)

	if err := router.Run(":" + env.AppPort); err != nil {
		log.Fatalf("server stopped: %v", err)
	}
}
