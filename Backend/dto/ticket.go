package dto

import "time"

type TicketRequest struct {
	Title       string    `json:"title" binding:"required"`
	UserID      uint      `json:"user_id" binding:"required"`
	Description string    `json:"description" binding:"required"`
	CategoryID  uint      `json:"category_id" binding:"required"`
	PriorityID  uint      `json:"priority_id" binding:"required"`
	StatusID    uint      `json:"status_id" binding:"required"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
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
	CreatedAt   string `json:"created_at"`
	UpdatedAt   string `json:"updated_at"`
}
