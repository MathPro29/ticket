package models

import (
	"time"

	"gorm.io/gorm"
)

type TicketStatuses struct {
	ID         uint           `gorm:"primarykey" json:"id"`
	CreatedAt  time.Time      `json:"-"`
	UpdatedAt  time.Time      `json:"-"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
	StatusName string         `json:"statusName" gorm:"not null"`
}
