package models

import "gorm.io/gorm"

type Tickets struct {
	gorm.Model
	UserID       uint            `json:"userId" gorm:"not null"`
	CategoryID   uint            `json:"categoryId" gorm:"not null"`
	PriorityID   uint            `json:"priorityId" gorm:"not null"`
	StatusID     uint            `json:"statusId" gorm:"not null"`
	User         *User           `json:"user" gorm:"foreignKey:UserID;references:ID"`
	Category     *Categories     `json:"category" gorm:"foreignKey:CategoryID;references:ID"`
	Priority     *Priorities     `json:"priority" gorm:"foreignKey:PriorityID;references:ID"`
	Status       *TicketStatuses `json:"status" gorm:"foreignKey:StatusID;references:ID"`
	Subject      string          `json:"subject" gorm:"not null"`
	Description  string          `json:"description" gorm:"not null"`
	ClosedReason string          `json:"closedReason" gorm:"type:text"`
}
