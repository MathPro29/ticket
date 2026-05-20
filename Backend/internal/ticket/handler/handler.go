package handler

import (
	"ticket-system-api/internal/ticket/usecase"

	"github.com/gin-gonic/gin"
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
}

func NewHandler(usecase usecase.TicketUsecase) TicketHandler {
	return &handler{usecase: usecase}
}

func (h *handler) Create(c *gin.Context) {
	h.usecase.Create(c)
}

func (h *handler) Get(c *gin.Context) {
	h.usecase.Get(c)
}

func (h *handler) List(c *gin.Context) {
	h.usecase.List(c)
}

func (h *handler) GetMyTickets(c *gin.Context) {
	h.usecase.GetMyTickets(c)
}

func (h *handler) Update(c *gin.Context) {
	h.usecase.Update(c)
}

func (h *handler) Delete(c *gin.Context) {
	h.usecase.Delete(c)
}
