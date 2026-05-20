package models

import "gorm.io/gorm"

type User struct {
	gorm.Model
	FirstName    string  `json:"firstName" gorm:"not null"`
	LastName     string  `json:"lastName" gorm:"not null"`
	Email        string  `json:"email" gorm:"uniqueIndex;not null"`
	PhoneNumber  *string `json:"phoneNumber" gorm:"type:varchar(20);index"`
	RoleID       uint    `json:"roleId" gorm:"not null;index;default:1"`
	Role         *Role   `json:"role" gorm:"foreignKey:RoleID;references:ID"`
	Provider     string
	ProviderID   string
	PasswordHash string `gorm:"not null"`
}
