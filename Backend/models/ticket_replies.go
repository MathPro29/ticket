package models

import "gorm.io/gorm"

type TicketReplies struct {
	gorm.Model
	TicketID uint     `json:"ticketId" gorm:"not null;index"`
	UserID   uint     `json:"userId" gorm:"not null;index"`
	Reply    string   `json:"reply" gorm:"not null"`
	User     *User    `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Ticket   *Tickets `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
}
