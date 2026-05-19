package models

import "gorm.io/gorm"

type Role struct {
	gorm.Model
	RoleName string `gorm:"not null;uniqueIndex"`

	Users []User `gorm:"foreignKey:RoleID"`
}
