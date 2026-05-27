package routes

import (
	"log"
	"strings"

	"ticket-system-api/configs"
	uploadhandler "ticket-system-api/internal/uploads/handler"
	uploadservice "ticket-system-api/internal/uploads/service"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func RegisterUploadRoutes(router *gin.Engine, db *gorm.DB, env *configs.Env) {
	uploader := newUploader(env)
	usecase := uploadusecase.NewUsecase(uploader)
	handler := uploadhandler.NewHandler(usecase, db)

	uploads := router.Group("/uploads")
	uploads.Use(middleware.UserAuthMiddleware(env.JWTSecret))
	uploads.Use(middleware.UploadRateLimit(env))

	// make 2 routes /ticket/my/file and /ticket/admin/file
	uploads.POST("/file", middleware.RequireUserOnly(), handler.UploadFile)
	uploads.POST("/admin/file", middleware.RequireAdminOrSuperadmin(), handler.UploadFileAdmin)
}

func newUploader(env *configs.Env) uploadusecase.Uploader {
	switch strings.ToLower(env.UploadProvider) {
	case "r2", "s3":
		return uploadservice.NewR2Uploader(
			env.R2Endpoint,
			env.R2Region,
			env.R2AccessKeyID,
			env.R2SecretAccessKey,
			env.R2Bucket,
			env.R2PublicBaseURL,
			env.R2ObjectPrefix,
		)
	case "mock":
		return uploadservice.NewMockUploader(env.UploadMockBaseURL)
	default:
		log.Printf("unknown UPLOAD_PROVIDER=%s, fallback to mock uploader", env.UploadProvider)
		return uploadservice.NewMockUploader(env.UploadMockBaseURL)
	}
}
