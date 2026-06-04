package handler

import (
	"log"
	"ticket-system-api/internal/dashboard/usecase"
	"ticket-system-api/middleware"
	"ticket-system-api/responses"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	usecase usecase.DashboardUsecase
}

func NewHandler(usecase usecase.DashboardUsecase) *Handler {
	return &Handler{usecase: usecase}
}

func (h *Handler) AdminDashboard(c *gin.Context) {
	data, err := h.usecase.AdminDashboard()
	if err != nil {
		log.Printf("[ERROR] AdminDashboard failed: %v", err)
		responses.Error(c, "INTERNAL_ERROR", "failed to get admin dashboard", err)
		return
	}
	responses.Success(c, "Success", "Success get admin dashboard", data)
}

func (h *Handler) UserDashboard(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	data, err := h.usecase.UserDashboard(userID)
	if err != nil {
		log.Printf("[ERROR] UserDashboard failed: userID=%d err=%v", userID, err)
		responses.Error(c, "INTERNAL_ERROR", "failed to get user dashboard", err)
		return
	}
	responses.Success(c, "Success", "Success get user dashboard", data)
}
