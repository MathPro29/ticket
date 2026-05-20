package dto

import "time"

type TicketRequest struct {
	Title       string    `json:"title" binding:"required"`
	UserID      uint      `json:"userId" binding:"required"`
	Description string    `json:"description" binding:"required"`
	CategoryID  uint      `json:"categoryId" binding:"required"`
	PriorityID  uint      `json:"priorityId" binding:"required"`
	StatusID    uint      `json:"statusId" binding:"required"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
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
