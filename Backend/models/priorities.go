package models

import "gorm.io/gorm"

type Priorities struct {
	gorm.Model
	PriorityName string `json:"priorityName" gorm:"not null"`
}
