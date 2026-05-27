package responses

import (
	"net/http"

	dto "ticket-system-api/dto"

	"github.com/gin-gonic/gin"
)

func Success(c *gin.Context, code string, message string, data interface{}) {
	_ = code
	c.JSON(http.StatusOK, dto.SuccessResponse{
		Success: true,
		Message: message,
		Data:    data,
	})
}

func SuccessCreated(c *gin.Context, message string, data interface{}) {
	c.JSON(http.StatusCreated, dto.SuccessResponse{
		Success: true,
		Message: message,
		Data:    data,
	})
}

func BulkStatusUpdated(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, dto.SuccessResponse{
		Success: true,
		Message: "Bulk Status Updated",
		Data:    data,
	})
}

// History + Details Ticket ในเส้นนั้น ใช้ description ในการคุยกัน
