package models

import "gorm.io/gorm"

type Role struct {
	gorm.Model
	RoleName string `json:"roleName" gorm:"not null;uniqueIndex"`

	Users []User `json:"users" gorm:"foreignKey:RoleID"`
}
