package models

import (
	"time"

	"gorm.io/gorm"
)

type Role struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"-"`
	UpdatedAt time.Time      `json:"-"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	RoleName  string         `json:"roleName" gorm:"not null;uniqueIndex"`

	Users []User `json:"users,omitempty" gorm:"foreignKey:RoleID"`
}
