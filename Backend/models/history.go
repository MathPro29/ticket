package models

import (
	"time"

	"gorm.io/gorm"
)

type History struct {
	ID                uint                `gorm:"primarykey" json:"id"`
	CreatedAt         time.Time           `json:"createdAt"`
	UpdatedAt         time.Time           `json:"updatedAt"`
	DeletedAt         gorm.DeletedAt      `gorm:"index" json:"-"`
	TicketID          uint                `json:"ticketId" gorm:"not null;index"`
	TicketNumber      string              `json:"ticketNumber" gorm:"type:varchar(20);index"`
	UserID            uint                `json:"userId" gorm:"not null;index"`
	TicketTitle       string              `json:"ticketTitle" gorm:"not null"`
	TicketDescription string              `json:"ticketDescription" gorm:"not null"`
	TicketCreatedAt   time.Time           `json:"ticketCreatedAt" gorm:"not null"`
	UserEmail         string              `json:"userEmail" gorm:"not null"`
	Ticket            *Tickets            `json:"-" gorm:"foreignKey:TicketID;references:ID"`
	User              *User               `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Attachments       []TicketAttachments `json:"attachments" gorm:"foreignKey:HistoryID"`
	Action            string              `json:"action" gorm:"not null"`
	ClosedReason      string              `json:"closedReason" gorm:""`
}
