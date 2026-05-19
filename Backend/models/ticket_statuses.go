package models

import "gorm.io/gorm"

type TicketStatuses struct {
	gorm.Model
	StatusName string `gorm:"not null"`
}
