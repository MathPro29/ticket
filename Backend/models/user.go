package models

import "gorm.io/gorm"

type User struct {
	gorm.Model
	FirstName    string  `gorm:"not null"`
	LastName     string  `gorm:"not null"`
	Email        string  `gorm:"uniqueIndex;not null"`
	PhoneNumber  *string `gorm:"type:varchar(20);index"`
	RoleID       uint    `gorm:"not null;index;default:1"`
	Role         *Role   `gorm:"foreignKey:RoleID;references:ID"`
	Provider     string
	ProviderID   string
	PasswordHash string `gorm:"not null"`
}
