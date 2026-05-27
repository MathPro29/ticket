package repository

import (
	"fmt"
	"ticket-system-api/models"

	"gorm.io/gorm"
)

type TicketRepository interface {
	CreateTicket(ticket *models.Tickets, userEmail string, attachments []models.TicketAttachments) error
	GetTickets() ([]models.Tickets, error)
	GetTicketsByUserID(userID uint) ([]models.Tickets, error)
	GetTicketByID(id uint) (models.Tickets, error)
	UpdateTicket(id uint, updates map[string]interface{}) error
	SearchMyTicketsNumber(userID uint, ticketNumber string) (*models.Tickets, error)
	SearchTicketNumber(ticketNumber string) (*models.Tickets, error)
	DeleteTicket(id uint) error
	BulkUpdateTicketStatus(ticketIDs []uint, statusID uint) error
	TicketAttachment(ticketID uint, filename string, fileURL string) error
}

type repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) TicketRepository {
	return &repository{db: db}
}

// create ticket and save between ticket and history table
func (r *repository) CreateTicket(ticket *models.Tickets, userEmail string, attachments []models.TicketAttachments) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(ticket).Error; err != nil {
			return err
		}

		ticket.TicketNumber = fmt.Sprintf("CS-%04d", ticket.ID)
		if err := tx.Model(ticket).Update("ticket_number", ticket.TicketNumber).Error; err != nil {
			return err
		}

		history := models.History{
			TicketID:          ticket.ID,
			TicketNumber:      ticket.TicketNumber,
			UserID:            ticket.UserID,
			TicketTitle:       ticket.Subject,
			TicketDescription: ticket.Description,
			TicketCreatedAt:   ticket.CreatedAt,
			UserEmail:         userEmail,
			Ticket:            ticket,
			Action:            "create",
		}

		if err := tx.Create(&history).Error; err != nil {
			return err
		}

		for i := range attachments {
			attachments[i].TicketID = ticket.ID
			attachments[i].HistoryID = &history.ID
			if err := tx.Create(&attachments[i]).Error; err != nil {
				return err
			}
		}
		return nil
	})
}

func (r *repository) GetTickets() ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("User").Preload("Category").Preload("Priority").Preload("Status").Preload("Attachments").Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) GetMyTickets(userID uint) ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("User").Preload("Category").Preload("Priority").Preload("Status").Preload("Attachments").Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) SearchMyTicketsNumber(userID uint, ticketNumber string) (*models.Tickets, error) {
	var ticket models.Tickets
	if err := r.db.
		Preload("User").
		Preload("Category").
		Preload("Priority").
		Preload("Status").
		Preload("Attachments").
		Where("user_id = ? AND ticket_number = ?", userID, ticketNumber).
		First(&ticket).Error; err != nil {
		return nil, err
	}
	return &ticket, nil
}

func (r *repository) SearchTicketNumber(ticketNumber string) (*models.Tickets, error) {
	var ticket models.Tickets
	if err := r.db.
		Preload("User").
		Preload("Category").
		Preload("Priority").
		Preload("Status").
		Preload("Attachments").
		Where("ticket_number = ?", ticketNumber).
		First(&ticket).Error; err != nil {
		return nil, err
	}
	return &ticket, nil
}

func (r *repository) GetTicketsByUserID(userID uint) ([]models.Tickets, error) {
	var tickets []models.Tickets
	if err := r.db.Preload("User").Preload("Category").Preload("Priority").Preload("Status").Preload("Attachments").Where("user_id = ?", userID).Find(&tickets).Error; err != nil {
		return nil, err
	}
	return tickets, nil
}

func (r *repository) GetTicketByID(id uint) (models.Tickets, error) {
	var ticket models.Tickets
	if err := r.db.Preload("User").Preload("Category").Preload("Priority").Preload("Status").Preload("Attachments").Where("id = ?", id).First(&ticket).Error; err != nil {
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

// for upload file in ticket
func (r *repository) TicketAttachment(ticketID uint, filename string, fileURL string) error {
	return r.db.Create(&models.TicketAttachments{
		TicketID: ticketID,
		FileName: filename,
		FilePath: fileURL,
	}).Error
}

func (r *repository) BulkUpdateTicketStatus(ticketIDs []uint, statusID uint) error {
	if err := r.db.Transaction(func(tx *gorm.DB) error {
		// บันทึก History ก่อน
		for _, ticketID := range ticketIDs {
			var ticket models.Tickets
			if err := tx.Preload("User").Where("id = ?", ticketID).First(&ticket).Error; err != nil {
				return err
			}

			userEmail := ""
			if ticket.User != nil {
				userEmail = ticket.User.Email
			}

			var existingHistory models.History
			if err := tx.Where("ticket_id = ?", ticket.ID).First(&existingHistory).Error; err == nil {
				existingHistory.TicketNumber = ticket.TicketNumber
				existingHistory.UserID = ticket.UserID
				existingHistory.TicketTitle = ticket.Subject
				existingHistory.TicketDescription = ticket.Description
				existingHistory.TicketCreatedAt = ticket.CreatedAt
				existingHistory.UserEmail = userEmail
				if err := tx.Save(&existingHistory).Error; err != nil {
					return err
				}
			} else {
				history := models.History{
					TicketID:          ticket.ID,
					TicketNumber:      ticket.TicketNumber,
					UserID:            ticket.UserID,
					TicketTitle:       ticket.Subject,
					TicketDescription: ticket.Description,
					TicketCreatedAt:   ticket.CreatedAt,
					UserEmail:         userEmail,
					Ticket:            &ticket,
				}
				if err := tx.Create(&history).Error; err != nil {
					return err
				}
			}
		}

		// อัปเดต Status
		if err := tx.Model(&models.Tickets{}).Where("id IN ?", ticketIDs).Update("status_id", statusID).Error; err != nil {
			return err
		}
		return nil
	}); err != nil {
		return err
	}
	return nil
}

func (r *repository) DeleteTicket(id uint) error {
	return r.db.Delete(&models.Tickets{}, id).Error
}
