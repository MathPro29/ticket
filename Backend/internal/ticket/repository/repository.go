package repository

import (
	"ticket-system-api/models"

	"gorm.io/gorm"
)

type TicketRepository interface {
	CreateTicket(ticket *models.Tickets, userEmail string) error
	GetTickets() ([]models.Tickets, error)
	GetTicketsByUserID(userID uint) ([]models.Tickets, error)
	GetTicketByID(id uint) (models.Tickets, error)
	UpdateTicket(id uint, updates map[string]interface{}) error
	DeleteTicket(id uint) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) TicketRepository {
	return &repository{db: db}
}

// create ticket and save between ticket and history table
func (r *repository) CreateTicket(ticket *models.Tickets, userEmail string) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(ticket).Error; err != nil {
			return err
		}

		// use dto history and save in history table
		history := models.History{
			TicketID:          ticket.ID,
			UserID:            ticket.UserID,
			TicketTitle:       ticket.Subject,
			TicketDescription: ticket.Description,
			TicketCreatedAt:   ticket.CreatedAt,
			UserEmail:         userEmail,
			Ticket:            ticket,
		}

		if err := tx.Create(&history).Error; err != nil {
			return err
		}
		return nil
	})
}

func (r *repository) GetTickets() ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("Category").Preload("Priority").Preload("Status").Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) GetMyTickets(userID uint) ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("Category").Preload("Priority").Preload("Status").Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) GetTicketsByUserID(userID uint) ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("Category").Preload("Priority").Preload("Status").Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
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

func (r *repository) UpdateTicket(id uint, updates map[string]interface{}) error {
	if err := r.db.Model(&models.Tickets{}).Where("id = ?", id).Updates(updates).Error; err != nil {
		return err
	}
	return nil
}

func (r *repository) DeleteTicket(id uint) error {
	return r.db.Delete(&models.Tickets{}, id).Error
}
