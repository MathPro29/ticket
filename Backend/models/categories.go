package models

import (
	"time"

	"gorm.io/gorm"
)

type Categories struct {
	ID           uint           `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time      `json:"-"`
	UpdatedAt    time.Time      `json:"-"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
	CategoryName string         `json:"categoryName" gorm:"not null"`
}
