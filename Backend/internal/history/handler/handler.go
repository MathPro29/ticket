package handler

import (
	"mime/multipart"
	"net/http"
	"strconv"
	"strings"
	"ticket-system-api/dto"
	"ticket-system-api/internal/history/usecase"
	"ticket-system-api/middleware"
	"ticket-system-api/responses"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
)

type handler struct {
	usecase usecase.HistoryUsecase
}

func NewHandler(usecase usecase.HistoryUsecase) *handler {
	return &handler{usecase: usecase}
}

func (h *handler) GetHistory(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	ticketID, err := parseTicketID(c)
	if err != nil {
		responses.BadRequest(c, "invalid ticket id")
		return
	}

	isAdmin := middleware.IsAdminOrSuperadmin(c)
	histories, err := h.usecase.GetTicketHistory(c, userID, isAdmin, ticketID, nil, "")
	if err != nil && err.Error() == "ticket not found" {
		responses.NotFound(c, err.Error())
		return
	}
	if err != nil && err.Error() == "forbidden" {
		responses.Forbidden(c, "forbidden")
		return
	}
	if err != nil {
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusOK, histories)
}

func (h *handler) AddMessage(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	ticketID, err := parseTicketID(c)
	if err != nil {
		responses.BadRequest(c, "invalid ticket id")
		return
	}

	var req dto.CreateHistoryMessageRequest
	var fileHeaders []*multipart.FileHeader
	var link string

	ct := c.GetHeader("Content-Type")
	if strings.Contains(ct, "multipart/form-data") {
		if err := c.ShouldBind(&req); err != nil {
			responses.ValidationError(c, err)
			return
		}
		if c.Request.MultipartForm != nil {
			fileHeaders = c.Request.MultipartForm.File["file"]
		}
		if len(fileHeaders) == 0 {
			if fileHeader, err := c.FormFile("file"); err == nil && fileHeader != nil {
				fileHeaders = []*multipart.FileHeader{fileHeader}
			}
		}
		link = c.PostForm("link")
	} else {
		if err := c.ShouldBindJSON(&req); err != nil {
			responses.ValidationError(c, err)
			return
		}
	}

	userEmail, _ := c.Get(middleware.ContextEmail)
	isAdmin := middleware.IsAdminOrSuperadmin(c)
	history, err := h.usecase.AddHistoryMessage(c, userID, isAdmin, toString(userEmail), ticketID, req, fileHeaders, link)
	if err != nil && err.Error() == "ticket not found" {
		responses.NotFound(c, err.Error())
		return
	}
	if err != nil && err.Error() == "forbidden" {
		responses.Forbidden(c, "forbidden")
		return
	}
	if err != nil && err.Error() == "ticket is already closed" {
		responses.BadRequest(c, err.Error())
		return
	}
	if err != nil {
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusCreated, history)
}

func parseTicketID(c *gin.Context) (uint, error) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		return 0, err
	}
	return uint(id), nil
}

func toString(value interface{}) string {
	str, _ := value.(string)
	return str
}
