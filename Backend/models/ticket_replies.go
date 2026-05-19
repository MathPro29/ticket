package models

import "gorm.io/gorm"

type TicketReplies struct {
	gorm.Model
	TicketID   uint     `gorm:"not null;index"`
	UserID     uint     `gorm:"not null;index"`
	Reply      string   `gorm:"not null"`
	User       *User    `gorm:"foreignKey:UserID;references:ID"`
	Ticket     *Tickets `gorm:"foreignKey:TicketID;references:ID"`
}
