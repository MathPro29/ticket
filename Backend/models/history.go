package models

import (
	"time"

	"gorm.io/gorm"
)

type History struct {
	gorm.Model
	TicketID          uint      `json:"ticketId" gorm:"not null;index"`
	UserID            uint      `json:"userId" gorm:"not null;index"`
	TicketTitle       string    `json:"ticketTitle" gorm:"not null"`
	TicketDescription string    `json:"ticketDescription" gorm:"not null"`
	TicketCreatedAt   time.Time `json:"ticketCreatedAt" gorm:"not null"`
	UserEmail         string    `json:"userEmail" gorm:"not null"`
	Ticket            *Tickets  `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
	User              *User     `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Action            string    `json:"action" gorm:"not null"`
}
