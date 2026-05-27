package models

import (
	"time"

	"gorm.io/gorm"
)

type Priorities struct {
	ID           uint           `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time      `json:"-"`
	UpdatedAt    time.Time      `json:"-"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
	PriorityName string         `json:"priorityName" gorm:"not null"`
}
