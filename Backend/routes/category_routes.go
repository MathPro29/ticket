package routes

import (
	"ticket-system-api/configs"
	"ticket-system-api/internal/category/handler"
	"ticket-system-api/internal/category/repository"
	"ticket-system-api/internal/category/usecase"
	"ticket-system-api/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func CategoryRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	repository := repository.NewRepository(db)
	usecase := usecase.NewUsecase(repository)
	handler := handler.NewCategoryHandler(usecase)

	category := router.Group("/category")
	category.Use(middleware.UserAuthMiddleware(env.JWTSecret))

	category.GET("/", handler.ListAllCategories) // list all categories -> admin, superadmin and user
	category.GET("/:id", handler.GetCategory)    // get category by id -> admin, superadmin and user

	// Admin Routes
	adminCategory := router.Group("/admin/category")
	adminCategory.Use(middleware.AdminAuthMiddleware(env.JWTSecret))

	adminCategory.POST("/create-category", handler.CreateCategory)       // create category -> admin and superadmin
	adminCategory.PUT("/update-category/:id", handler.UpdateCategory)    // update category -> admin and superadmin
	adminCategory.DELETE("/delete-category/:id", handler.DeleteCategory) // delete category -> admin and superadmin
}
