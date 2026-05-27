package models

import (
	"time"

	"gorm.io/gorm"
)

type Tickets struct {
	ID uint `gorm:"primarykey;autoIncrement:true" json:"id"`
	// CreatedAt    time.Time       `json:"createdAt"`
	// UpdatedAt    time.Time       `json:"updatedAt"`
	// DeletedAt    *time.Time      `gorm:"index" json:"deletedAt"`
	CreatedAt    time.Time          `gorm:"type:timestamptz;default:now()" json:"createdAt"`
	UpdatedAt    time.Time          `gorm:"type:timestamptz;default:now()" json:"updatedAt"`
	DeletedAt    gorm.DeletedAt     `gorm:"type:timestamptz;index" json:"-"`
	TicketNumber string             `json:"ticketNumber" gorm:"uniqueIndex;type:varchar(20)"`
	UserID       uint               `json:"userId" gorm:"not null"`
	CategoryID   uint               `json:"categoryId" gorm:"not null"`
	PriorityID   uint               `json:"priorityId" gorm:"not null"`
	StatusID     uint               `json:"statusId" gorm:"not null"`
	User         *User              `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Category     *Categories        `json:"category" gorm:"foreignKey:CategoryID;references:ID"`
	Priority     *Priorities        `json:"priority" gorm:"foreignKey:PriorityID;references:ID"`
	Status       *TicketStatuses    `json:"status" gorm:"foreignKey:StatusID;references:ID"`
	Subject      string             `json:"subject" gorm:"not null"`
	Description  string             `json:"description" gorm:"not null"`
	Attachments  []TicketAttachments `json:"attachments" gorm:"foreignKey:TicketID"`
	ClosedReason string             `json:"closedReason" gorm:"type:text"`
}
