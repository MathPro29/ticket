package models

import "gorm.io/gorm"

type Todo struct {
	gorm.Model
	UserID      uint   `json:"userId" gorm:"not null;index"`
	Title       string `json:"title" gorm:"not null"`
	Description string `json:"description"`
	IsDone      bool   `json:"isDone" gorm:"default:false"`
}
