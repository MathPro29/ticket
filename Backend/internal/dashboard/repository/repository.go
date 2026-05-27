package repository

import (
	"fmt"
	"ticket-system-api/dto"
	"ticket-system-api/models"
	"time"

	"gorm.io/gorm"
)

type Repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) AdminDashboard() (*dto.AdminDashboardResponse, error) {
	var totalTicket int64
	if err := r.db.Model(&models.Tickets{}).Count(&totalTicket).Error; err != nil {
		return nil, err
	}

	var totalUser int64
	if err := r.db.Model(&models.User{}).Count(&totalUser).Error; err != nil {
		return nil, err
	}

	var totalAdmin int64
	if err := r.db.Model(&models.User{}).
		Joins("JOIN roles ON roles.id = users.role_id").
		Where("LOWER(roles.role_name) IN ?", []string{"admin", "superadmin"}).
		Count(&totalAdmin).Error; err != nil {
		return nil, err
	}

	var totalClosedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("LOWER(ticket_statuses.status_name) = ?", "closed").
		Count(&totalClosedTicket).Error; err != nil {
		return nil, err
	}

	var totalOpenTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("LOWER(ticket_statuses.status_name) = ?", "open").
		Count(&totalOpenTicket).Error; err != nil {
		return nil, err
	}

	var totalPendingTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("LOWER(ticket_statuses.status_name) = ?", "pending").
		Count(&totalPendingTicket).Error; err != nil {
		return nil, err
	}

	var totalResolvedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("LOWER(ticket_statuses.status_name) = ?", "resolved").
		Count(&totalResolvedTicket).Error; err != nil {
		return nil, err
	}

	todayStr := time.Now().Format("2006-01-02")

	var todayNewTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", todayStr, "new").
		Count(&todayNewTicket).Error; err != nil {
		return nil, err
	}

	var todayResolvedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", todayStr, "resolved").
		Count(&todayResolvedTicket).Error; err != nil {
		return nil, err
	}

	var todayClosedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", todayStr, "closed").
		Count(&todayClosedTicket).Error; err != nil {
		return nil, err
	}

	var todayInProgressTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", todayStr, "in progress").
		Count(&todayInProgressTicket).Error; err != nil {
		return nil, err
	}

	return &dto.AdminDashboardResponse{
		RoleName:              "Admin",
		TotalTickets:          totalTicket,
		TotalUsers:            totalUser,
		TotalAdmins:           totalAdmin,
		TotalClosedTickets:    totalClosedTicket,
		TotalOpenTickets:      totalOpenTicket,
		TotalPendingTickets:   totalPendingTicket,
		TotalResolvedTickets:  totalResolvedTicket,
		TodayNewTicket:        todayNewTicket,
		TodayResolvedTicket:   todayResolvedTicket,
		TodayClosedTicket:     todayClosedTicket,
		TodayInProgressTicket: todayInProgressTicket,
	}, nil
}

func (r *Repository) UserDashboard(userID uint) (*dto.UserDashboardResponse, error) {
	var totalTicket int64
	if err := r.db.Model(&models.Tickets{}).Where("user_id = ?", userID).Count(&totalTicket).Error; err != nil {
		return nil, err
	}

	var totalClosedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND LOWER(ticket_statuses.status_name) = ?", userID, "closed").
		Count(&totalClosedTicket).Error; err != nil {
		return nil, err
	}

	var totalOpenTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND LOWER(ticket_statuses.status_name) = ?", userID, "open").
		Count(&totalOpenTicket).Error; err != nil {
		return nil, err
	}

	var totalPendingTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND LOWER(ticket_statuses.status_name) = ?", userID, "pending").
		Count(&totalPendingTicket).Error; err != nil {
		return nil, err
	}

	var totalResolvedTicket int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND LOWER(ticket_statuses.status_name) = ?", userID, "resolved").
		Count(&totalResolvedTicket).Error; err != nil {
		return nil, err
	}

	todayStr := time.Now().Format("2006-01-02")

	var todayTickets int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ?", userID, todayStr).
		Count(&todayTickets).Error; err != nil {
		return nil, err
	}

	var todayResolved int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", userID, todayStr, "resolved").
		Count(&todayResolved).Error; err != nil {
		return nil, err
	}

	var todayClosed int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", userID, todayStr, "closed").
		Count(&todayClosed).Error; err != nil {
		return nil, err
	}

	var todayInProgress int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", userID, todayStr, "in progress").
		Count(&todayInProgress).Error; err != nil {
		return nil, err
	}

	var newMessageCount int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", userID, todayStr, "new").
		Count(&newMessageCount).Error; err != nil {
		return nil, err
	}

	var unreadMessageCount int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ? AND LOWER(ticket_statuses.status_name) = ?", userID, todayStr, "new").
		Count(&unreadMessageCount).Error; err != nil {
		return nil, err
	}

	var totalMessageCount int64
	if err := r.db.Model(&models.Tickets{}).
		Joins("JOIN ticket_statuses ON ticket_statuses.id = tickets.status_id").
		Where("tickets.user_id = ? AND DATE(tickets.created_at) = ?", userID, todayStr).
		Count(&totalMessageCount).Error; err != nil {
		return nil, err
	}

	// show welcome, username
	var firstName, lastName string
	if err := r.db.Model(&models.User{}).
		Where("id = ?", userID).
		Pluck("first_name", &firstName).
		Pluck("last_name", &lastName).Error; err != nil {
		return nil, err
	}
	userName := fmt.Sprintf("Welcome, %s %s", firstName, lastName)

	return &dto.UserDashboardResponse{
		Name:                 userName,
		TotalTickets:         totalTicket,
		TotalClosedTickets:   totalClosedTicket,
		TotalOpenTickets:     totalOpenTicket,
		TotalPendingTickets:  totalPendingTicket,
		TotalResolvedTickets: totalResolvedTicket,
		TodayTickets:         todayTickets,
		TodayResolved:        todayResolved,
		TodayClosed:          todayClosed,
		TodayInProgress:      todayInProgress,
		NewMessageCount:      newMessageCount,
		UnreadMessageCount:   unreadMessageCount,
		TotalMessageCount:    totalMessageCount,
	}, nil
}
