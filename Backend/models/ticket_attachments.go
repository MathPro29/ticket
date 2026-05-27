package models

import (
	"time"

	"gorm.io/gorm"
)

type TicketAttachments struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	TicketID  uint           `json:"ticketId" gorm:"not null;index"`
	HistoryID *uint          `json:"historyId" gorm:"index"`
	UserID    uint           `json:"userId" gorm:"not null;index"`
	FilePath  string         `json:"filePath" gorm:"not null"`
	FileName  string         `json:"fileName" gorm:"not null"`
	FileSize  int64          `json:"fileSize" gorm:"not null"`
	FileType  string         `json:"fileType" gorm:"not null"`
	Ticket    *Tickets       `json:"ticket" gorm:"foreignKey:TicketID;references:ID"`
	User      *User          `json:"user" gorm:"foreignKey:UserID;references:ID"`
}
