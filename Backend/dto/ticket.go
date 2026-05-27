package dto

import (
	"time"

	"gorm.io/gorm"
)

type TicketRequest struct {
	gorm.Model
	Title        string    `json:"title" form:"title" binding:"required"`
	TicketNumber *string   `gorm:"type:varchar(20)" json:"ticketNumber" form:"ticketNumber"`
	UserID       uint      `json:"userId" form:"userId" binding:"required"`
	Description  string    `json:"description" form:"description" binding:"required"`
	CategoryID   uint      `json:"categoryId" form:"categoryId" binding:"required"`
	PriorityID   uint      `json:"priorityId" form:"priorityId" binding:"required"`
	StatusID     uint      `json:"statusId" form:"statusId" binding:"required"`
	CreatedAt    time.Time `json:"createdAt" form:"createdAt"`
	UpdatedAt    time.Time `json:"updatedAt" form:"updatedAt"`
	Link         string    `json:"link" form:"link"`
}

type TicketResponse struct {
	ID          uint   `json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Status      string `json:"status"`
	Priority    string `json:"priority"`
	Category    string `json:"category"`
	Assignee    string `json:"assignee"`
	Reporter    string `json:"reporter"`
	CreatedAt   string `json:"createdAt"`
	UpdatedAt   string `json:"updatedAt"`
}

type TicketStatusUpdateRequest struct {
	StatusID     uint   `json:"statusId" binding:"required"`
	ClosedReason string `json:"closedReason"`
}

type SearchTicketRequest struct {
	TicketNumber string `form:"ticketNumber" binding:"required"`
}
