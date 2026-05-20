package usecase

import (
	"errors"
	"net/http"
	"strconv"
	"ticket-system-api/dto"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	"ticket-system-api/middleware"
	"ticket-system-api/models"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

var (
	errTicketNotFound  = errors.New("ticket not found")
	errInvalidTicketID = errors.New("invalid ticket id")
	errForbidden       = errors.New("forbidden access to ticket")
)

type TicketUsecase interface {
	Create(c *gin.Context)
	Get(c *gin.Context)
	GetMyTickets(c *gin.Context)
	List(c *gin.Context)
	Update(c *gin.Context)
	Delete(c *gin.Context)
}

type usecase struct {
	ticketRepo ticketrepo.TicketRepository
}

func NewUsecase(repo ticketrepo.TicketRepository) TicketUsecase {
	return &usecase{ticketRepo: repo}
}

func (u *usecase) Create(c *gin.Context) {
	var req dto.TicketRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	ticket := models.Tickets{
		UserID:      userID,
		CategoryID:  req.CategoryID,
		PriorityID:  req.PriorityID,
		StatusID:    req.StatusID,
		Subject:     req.Title,
		Description: req.Description,
	}

	userEmail, _ := c.Get(middleware.ContextEmail)

	if err := u.ticketRepo.CreateTicket(&ticket, toString(userEmail)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, ticket)
}

// get all tickets by user
func (u *usecase) GetMyTickets(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	tickets, err := u.ticketRepo.GetTicketsByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if len(tickets) == 0 {
		utils.NoDataFound(c)
		return
	}
	c.JSON(http.StatusOK, tickets)
}

// only admin and superadmin can access all tickets if user enter path show 403
func (u *usecase) List(c *gin.Context) {
	userID, ok := middleware.CurrentUserID(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	if !middleware.IsAdminOrSuperadmin(c) {
		c.JSON(http.StatusForbidden, gin.H{"error": errForbidden.Error()})
		return
	}

	var (
		tickets []models.Tickets
		err     error
	)
	if middleware.IsAdminOrSuperadmin(c) {
		tickets, err = u.ticketRepo.GetTickets()
	} else {
		tickets, err = u.ticketRepo.GetTicketsByUserID(userID)
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

func (u *usecase) Get(c *gin.Context) {
	ticketID, err := parseTicketID(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ticket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": errTicketNotFound.Error()})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !middleware.CanAccessTicket(c, ticket.UserID) {
		c.JSON(http.StatusForbidden, gin.H{"error": errForbidden.Error()})
		return
	}
	c.JSON(http.StatusOK, ticket)
}

// admin and superadmin can update all status
func (u *usecase) Update(c *gin.Context) {
	ticketID, err := parseTicketID(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	existingTicket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": errTicketNotFound.Error()})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !middleware.CanAccessTicket(c, existingTicket.UserID) {
		c.JSON(http.StatusForbidden, gin.H{"error": errForbidden.Error()})
		return
	}

	var req dto.TicketStatusUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updateData := map[string]interface{}{
		"status_id":     req.StatusID,
		"closed_reason": req.ClosedReason,
	}
	if err := u.ticketRepo.UpdateTicket(existingTicket.ID, updateData); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "ticket status updated", "Data": updateData})
}

func (u *usecase) Delete(c *gin.Context) {
	ticketID, err := parseTicketID(c)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	ticket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": errTicketNotFound.Error()})
		return
	} else if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if !middleware.CanAccessTicket(c, ticket.UserID) {
		c.JSON(http.StatusForbidden, gin.H{"error": errForbidden.Error()})
		return
	}

	if err := u.ticketRepo.DeleteTicket(ticketID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "ticket " + strconv.FormatUint(uint64(ticketID), 10) + " deleted"})
}

func parseTicketID(c *gin.Context) (uint, error) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		return 0, errInvalidTicketID
	}
	return uint(id), nil
}

func toString(value interface{}) string {
	str, _ := value.(string)
	return str
}
