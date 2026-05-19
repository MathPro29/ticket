package models

import (
	"time"

	"gorm.io/gorm"
)

type History struct {
	gorm.Model
	TicketID          uint      `gorm:"not null;index"`
	UserID            uint      `gorm:"not null;index"`
	TicketTitle       string    `gorm:"not null"`
	TicketDescription string    `gorm:"not null"`
	TicketCreatedAt   time.Time `gorm:"not null"`
	UserEmail         string    `gorm:"not null"`
	Ticket            *Tickets  `gorm:"foreignKey:TicketID;references:ID"`
	User              *User     `gorm:"foreignKey:UserID;references:ID"`
	Action            string    `gorm:"not null"`
}
