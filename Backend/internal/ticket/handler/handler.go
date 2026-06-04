package handler

import (
	"encoding/json"
	"log"
	"mime/multipart"
	"net/http"
	"strconv"
	"strings"
	"ticket-system-api/dto"
	"ticket-system-api/internal/ticket/usecase"
	"ticket-system-api/middleware"
	"ticket-system-api/responses"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
)

type handler struct {
	usecase usecase.TicketUsecase
}

type TicketHandler interface {
	Create(c *gin.Context)
	Get(c *gin.Context)
	GetMyTickets(c *gin.Context)
	List(c *gin.Context)
	Update(c *gin.Context)
	Delete(c *gin.Context)
	SearchMyTicketsNumber(c *gin.Context)
	BulkUpdateStatusRequest(c *gin.Context)
}

func NewHandler(usecase usecase.TicketUsecase) TicketHandler {
	return &handler{usecase: usecase}
}

func (h *handler) Create(c *gin.Context) {
	var req dto.TicketRequest

	contentType := c.ContentType()
	isMultipart := strings.Contains(contentType, "multipart/form-data")
	if !isMultipart {
		// Attempt to parse as multipart form-data to handle clients sending wrong Content-Type
		if err := c.Request.ParseMultipartForm(32 << 20); err == nil {
			isMultipart = true
		}
	}

	if isMultipart {
		bindErr := c.ShouldBindWith(&req, binding.FormMultipart)
		if bindErr != nil || req.Title == "" {
			jsonData := c.Request.FormValue("data")
			if jsonData == "" {
				jsonData = c.Request.FormValue("ticket")
			}
			if jsonData != "" {
				if err := json.Unmarshal([]byte(jsonData), &req); err != nil {
					responses.ValidationError(c, err)
					return
				}
			} else {
				if bindErr != nil {
					responses.ValidationError(c, bindErr)
				} else {
					responses.BadRequest(c, "title is required")
				}
				return
			}
		}
	} else {
		if err := c.ShouldBindJSON(&req); err != nil {
			responses.ValidationError(c, err)
			return
		}
	}

	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	userEmail, _ := c.Get(middleware.ContextEmail)
	isAdmin := middleware.IsAdminOrSuperadmin(c)
	log.Printf("[DEBUG] CreateTicket: userID=%d, isAdmin=%t, req.UserID=%d", userID, isAdmin, req.UserID)

	var fileHeaders []*multipart.FileHeader
	if c.Request.MultipartForm != nil {
		fileHeaders = c.Request.MultipartForm.File["file"]
	}
	if len(fileHeaders) == 0 {
		if fileHeader, err := c.FormFile("file"); err == nil && fileHeader != nil {
			fileHeaders = []*multipart.FileHeader{fileHeader}
		}
	}
	link := req.Link

	ticket, err := h.usecase.Create(c, userID, isAdmin, toString(userEmail), req, fileHeaders, link)
	if err != nil {
		errMsg := err.Error()
		if errMsg == "title is required" ||
			errMsg == "link is not valid google drive link" ||
			errMsg == "video need link on google drive only" ||
			strings.Contains(errMsg, "file too large") {
			responses.BadRequest(c, errMsg)
			return
		}
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusCreated, ticket)
}

func (h *handler) Get(c *gin.Context) {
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

	ticket, err := h.usecase.GetByID(c, userID, middleware.IsAdminOrSuperadmin(c), ticketID)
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

	utils.Success(c, http.StatusOK, ticket)
}

func (h *handler) SearchMyTicketsNumber(c *gin.Context) {
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	ticketNumber := c.Query("ticketNumber")
	if ticketNumber == "" {
		ticketNumber = c.Param("ticketNumber")
	}
	if ticketNumber == "" {
		responses.BadRequest(c, "ticket number is required")
		return
	}

	isAdmin := middleware.IsAdminOrSuperadmin(c)
	ticket, err := h.usecase.SearchMyTicketsNumber(c, userID, isAdmin, ticketNumber)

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

	utils.Success(c, http.StatusOK, ticket)
}

func (h *handler) List(c *gin.Context) {
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}
	if !middleware.IsAdminOrSuperadmin(c) {
		responses.Forbidden(c, "forbidden no permission to access")
		return
	}

	tickets, err := h.usecase.List(c)
	if err != nil {
		log.Printf("[ERROR] ListTickets failed: %v", err)
		responses.InternalError(c)
		return
	}
	if len(tickets) == 0 {
		responses.NoDataFound(c)
		return
	}

	utils.Success(c, http.StatusOK, tickets)
}

func (h *handler) GetMyTickets(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	tickets, err := h.usecase.GetMyTickets(c, userID)
	if err != nil {
		log.Printf("[ERROR] GetMyTickets failed: userID=%d err=%v", userID, err)
		responses.InternalError(c)
		return
	}
	if len(tickets) == 0 {
		responses.NoDataFound(c)
		return
	}

	utils.Success(c, http.StatusOK, tickets)
}

func (h *handler) Update(c *gin.Context) {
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

	var req dto.TicketStatusUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		responses.ValidationError(c, err)
		return
	}

	ticket, err := h.usecase.UpdateStatus(c, userID, middleware.IsAdminOrSuperadmin(c), ticketID, req)
	if err != nil && err.Error() == "ticket not found" {
		responses.NotFound(c, err.Error())
		return
	}
	if err != nil && err.Error() == "forbidden" {
		responses.Forbidden(c, "forbidden")
		return
	}
	if err != nil && err.Error() == "status id is required" {
		responses.BadRequest(c, err.Error())
		return
	}
	if err != nil {
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusOK, ticket)
}

func (h *handler) BulkUpdateStatusRequest(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	var req dto.BulkUpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		responses.ValidationError(c, err)
		return
	}

	ticket, err := h.usecase.BulkUpdateStatus(c, userID, middleware.IsAdminOrSuperadmin(c), req)
	if err != nil && err.Error() == "ticket not found" {
		responses.NotFound(c, err.Error())
		return
	}
	if err != nil && err.Error() == "forbidden" {
		responses.Forbidden(c, "forbidden")
		return
	}
	if err != nil && err.Error() == "status id is required" {
		responses.BadRequest(c, err.Error())
		return
	}
	if err != nil {
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusOK, ticket)
}

func (h *handler) Delete(c *gin.Context) {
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
	if err := h.usecase.Delete(c, userID, isAdmin, ticketID); err != nil && err.Error() == "ticket not found" {
		responses.NotFound(c, err.Error())
		return
	} else if err != nil && err.Error() == "forbidden" {
		responses.Forbidden(c, "forbidden")
		return
	} else if err != nil {
		responses.InternalError(c)
		return
	}

	utils.Success(c, http.StatusOK, gin.H{"deleted": true, "ticketId": ticketID, "deletedByAdmin": isAdmin})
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
