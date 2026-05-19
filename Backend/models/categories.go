package models

import "gorm.io/gorm"

type Categories struct {
	gorm.Model
	CategoryName string `gorm:"not null"`
}
