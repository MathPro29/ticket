package usecase

import (
	"net/http"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	"ticket-system-api/models"

	"github.com/gin-gonic/gin"
)

type TicketUsecase interface {
	Create(c *gin.Context)
	Get(c *gin.Context)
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
	var ticket models.Tickets
	if err := c.ShouldBindJSON(&ticket); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := u.ticketRepo.CreateTicket(&ticket); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, ticket)
}

func (u *usecase) List(c *gin.Context) {
	tickets, err := u.ticketRepo.GetTickets()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

func (u *usecase) Get(c *gin.Context) {
	tickets, err := u.ticketRepo.GetTickets()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

func (u *usecase) Update(c *gin.Context) {
	tickets, err := u.ticketRepo.GetTickets()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}

func (u *usecase) Delete(c *gin.Context) {
	tickets, err := u.ticketRepo.GetTickets()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tickets)
}
