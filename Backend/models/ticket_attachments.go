package models

import "gorm.io/gorm"

type TicketAttachments struct {
	gorm.Model
	TicketID uint     `gorm:"not null;index"`
	UserID   uint     `gorm:"not null;index"`
	FilePath string   `gorm:"not null"`
	FileName string   `gorm:"not null"`
	FileSize int64    `gorm:"not null"`
	FileType string   `gorm:"not null"`
	Ticket   *Tickets `gorm:"foreignKey:TicketID;references:ID"`
	User     *User    `gorm:"foreignKey:UserID;references:ID"`
}
