package models

import "gorm.io/gorm"

type TicketAttachments struct {
	gorm.Model
	TicketID uint     `json:"ticketId" gorm:"not null;index"`
	UserID   uint     `json:"userId" gorm:"not null;index"`
	FilePath string   `json:"filePath" gorm:"not null"`
	FileName string   `json:"fileName" gorm:"not null"`
	FileSize int64    `json:"fileSize" gorm:"not null"`
	FileType string   `json:"fileType" gorm:"not null"`
	Ticket   *Tickets `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
	User     *User    `gorm:"foreignKey:UserID;references:ID"`
}
