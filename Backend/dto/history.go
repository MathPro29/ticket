package dto

import (
	"time"

	tickets "ticket-system-api/models"
	user "ticket-system-api/models"
)

type TicketHistory struct {
	ID                uint             `json:"id" gorm:"primaryKey"`
	TicketID          uint             `json:"ticketId" gorm:"not null;index"`
	UserID            uint             `json:"userId" gorm:"not null;index"`
	TicketTitle       string           `json:"ticketTitle" gorm:"not null"`
	TicketDescription string           `json:"ticketDescription" gorm:"not null"`
	TicketCreatedAt   time.Time        `json:"ticketCreatedAt" gorm:"not null"`
	UserEmail         string           `json:"userEmail" gorm:"not null"`
	Ticket            *tickets.Tickets `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
	User              *user.User       `json:"user" gorm:"foreignKey:UserID;references:ID"`
	ClosedReason      string           `json:"closedReason" gorm:"not null"`
}
