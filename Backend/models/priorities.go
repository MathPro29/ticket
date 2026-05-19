package models

import "gorm.io/gorm"

type Priorities struct {
	gorm.Model
	PriorityName string `gorm:"not null"`
}
