package repository

import (
	"ticket-system-api/models"

	"gorm.io/gorm"
)

type TicketRepository interface {
	CreateTicket(ticket *models.Tickets) error
	GetTickets() ([]models.Tickets, error)
	GetTicketByID(id uint) (models.Tickets, error)
	UpdateTicket(ticket *models.Tickets) error
	DeleteTicket(id uint) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) TicketRepository {
	return &repository{db: db}
}

func (r *repository) CreateTicket(ticket *models.Tickets) error {
	return r.db.Create(ticket).Error
}

func (r *repository) GetTickets() ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("Category").Preload("Priority").Preload("Status").Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) GetTicketByID(id uint) (models.Tickets, error) {
	var ticket models.Tickets
	if err := r.db.Preload("Category").Preload("Priority").Preload("Status").Where("id = ?", id).First(&ticket).Error; err != nil {
		return models.Tickets{}, err
	}
	return ticket, nil
}

func (r *repository) UpdateTicket(ticket *models.Tickets) error {
	return r.db.Save(ticket).Error
}

func (r *repository) DeleteTicket(id uint) error {
	return r.db.Delete(&models.Tickets{}, id).Error
}
