package dto

import (
	"time"

	tickets "ticket-system-api/models"
	user "ticket-system-api/models"
)

type TicketHistory struct {
	ID                uint                       `json:"id" gorm:"primaryKey"`
	TicketID          uint                       `json:"ticketId" gorm:"not null;index"`
	TicketNumber      string                     `json:"ticketNumber" gorm:"type:varchar(20);index"`
	UserID            uint                       `json:"userId" gorm:"not null;index"`
	TicketTitle       string                     `json:"ticketTitle" gorm:"not null"`
	TicketDescription string                     `json:"ticketDescription" gorm:"not null"`
	TicketCreatedAt   time.Time                  `json:"ticketCreatedAt" gorm:"not null"`
	UserEmail         string                     `json:"userEmail" gorm:"not null"`
	Ticket            *tickets.Tickets           `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
	User              *user.User                 `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Attachments       *tickets.TicketAttachments `json:"attachments" gorm:"foreignKey:HistoryID;references:ID"`
	ClosedReason      string                     `json:"closedReason" gorm:"not null"`
}

type CreateHistoryMessageRequest struct {
	Description string `json:"description" form:"description" binding:"required"`
	Link        string `json:"link" form:"link"`
}

type CleanHistoryMessage struct {
	ID                uint       `json:"id"`
	CreatedAt         time.Time  `json:"createdAt"`
	UserID            uint       `json:"userId"`
	UserEmail         string     `json:"userEmail"`
	TicketDescription string     `json:"ticketDescription"`
	User              *user.User `json:"user"`
	AttachmentsR2     string     `json:"attachmentsR2"`
	AttachmentsGdrive string     `json:"attachmentsGdrive"`
	Action            string     `json:"action"`
	ClosedReason      string     `json:"closedReason"`
}

type TicketHistoryResponse struct {
	TicketTitle  string                `json:"ticketTitle"`
	TicketNumber string                `json:"ticketNumber"`
	Histories    []CleanHistoryMessage `json:"histories"`
	ClosedReason string                `json:"closedReason" gorm:"not null"`
}
