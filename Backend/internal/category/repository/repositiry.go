package repository

import (
	categoryModel "ticket-system-api/models"

	"gorm.io/gorm"
)

type Repository struct {
	db *gorm.DB
}

type RepositoryInterface interface {
	List() ([]categoryModel.Categories, error)
	GetByID(id uint) (*categoryModel.Categories, error)
	Create(category *categoryModel.Categories) error
	Delete(id uint) error
	Update(id uint, category *categoryModel.Categories) error
}

func NewRepository(db *gorm.DB) RepositoryInterface {
	return &Repository{db: db}
}

// get all categories
func (r *Repository) List() ([]categoryModel.Categories, error) {
	var categories []categoryModel.Categories
	err := r.db.Find(&categories).Error
	return categories, err
}

func (r *Repository) GetByID(id uint) (*categoryModel.Categories, error) {
	var category categoryModel.Categories
	if err := r.db.First(&category, id).Error; err != nil {
		return nil, err
	}
	return &category, nil
}

// create
func (r *Repository) Create(category *categoryModel.Categories) error {
	return r.db.Create(category).Error
}

// delete
func (r *Repository) Delete(id uint) error {
	return r.db.Delete(&categoryModel.Categories{}, id).Error
}

// update
func (r *Repository) Update(id uint, category *categoryModel.Categories) error {
	return r.db.Model(&categoryModel.Categories{}).Where("id = ?", id).Updates(map[string]interface{}{
		"category_name": category.CategoryName,
	}).Error
}
