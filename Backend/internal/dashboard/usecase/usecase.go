package usecase

import (
	"ticket-system-api/dto"
	"ticket-system-api/internal/dashboard/repository"
)

type DashboardUsecase interface {
	AdminDashboard() (*dto.AdminDashboardResponse, error)
	UserDashboard(userID uint) (*dto.UserDashboardResponse, error)
}

type usecase struct {
	repository *repository.Repository
}

func NewUsecase(repo *repository.Repository) DashboardUsecase {
	return &usecase{repository: repo}
}

func (u *usecase) AdminDashboard() (*dto.AdminDashboardResponse, error) {
	return u.repository.AdminDashboard()
}

func (u *usecase) UserDashboard(userID uint) (*dto.UserDashboardResponse, error) {
	return u.repository.UserDashboard(userID)
}
