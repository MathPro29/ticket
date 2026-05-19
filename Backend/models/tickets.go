package models

import "gorm.io/gorm"

type Tickets struct {
	gorm.Model
	UserID       uint            `gorm:"not null"`
	CategoryID   uint            `gorm:"not null"`
	PriorityID   uint            `gorm:"not null"`
	StatusID     uint            `gorm:"not null"`
	User         *User           `gorm:"foreignKey:UserID;references:ID"`
	Category     *Categories     `gorm:"foreignKey:CategoryID;references:ID"`
	Priority     *Priorities     `gorm:"foreignKey:PriorityID;references:ID"`
	Status       *TicketStatuses `gorm:"foreignKey:StatusID;references:ID"`
	Subject      string          `gorm:"not null"`
	Description  string          `gorm:"not null"`
	ClosedReason string
}
