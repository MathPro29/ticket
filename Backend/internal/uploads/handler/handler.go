package handler

import (
	"errors"
	"net/http"

	uploadservice "ticket-system-api/internal/uploads/service"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	usecase uploadusecase.Usecase
}

func NewHandler(usecase uploadusecase.Usecase) *Handler {
	return &Handler{usecase: usecase}
}

func (h *Handler) UploadFile(c *gin.Context) {

	fileHeader, err := c.FormFile("file")
	if err != nil || fileHeader == nil {
		utils.Error(c, http.StatusBadRequest, "UPLOAD_FAILED", "file is required")
		return
	}

	item, err := h.usecase.UploadFile(c.Request.Context(), fileHeader)
	if errors.Is(err, uploadservice.ErrInvalidR2Config) {
		utils.Error(c, http.StatusInternalServerError, "UPLOAD_CONFIG_INVALID", "upload provider config is incomplete")
		return
	}
	if err != nil {
		utils.Error(c, http.StatusInternalServerError, "UPLOAD_FAILED", "failed to upload file")
		return
	}

	utils.Success(c, http.StatusOK, item)
}
