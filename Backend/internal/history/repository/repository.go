package repository

import (
	"ticket-system-api/models"

	"gorm.io/gorm"
)

type HistoryRepository interface {
	GetHistoryByTicketID(ticketID uint) ([]models.History, error)
	CreateHistory(history *models.History) error
	GetTicketByID(id uint) (models.Tickets, error)
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) HistoryRepository {
	return &repository{db: db}
}

func (r *repository) GetHistoryByTicketID(ticketID uint) ([]models.History, error) {
	var histories []models.History
	if err := r.db.Preload("User").Preload("Attachments").Where("ticket_id = ?", ticketID).Order("created_at asc").Find(&histories).Error; err != nil {
		return nil, err
	}

	return histories, nil
}

func (r *repository) CreateHistory(history *models.History) error {
	return r.db.Create(history).Error
}

func (r *repository) GetTicketByID(id uint) (models.Tickets, error) {
	var ticket models.Tickets
	if err := r.db.Preload("Status").Where("id = ?", id).First(&ticket).Error; err != nil {
		return models.Tickets{}, err
	}
	return ticket, nil
}
