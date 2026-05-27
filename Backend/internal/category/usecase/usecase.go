package usecase

import (
	"errors"
	"strings"

	categoryrepo "ticket-system-api/internal/category/repository"
	categoryModel "ticket-system-api/models"

	"gorm.io/gorm"
)

var errCategoryNameRequired = errors.New("category name is required")

type CategoryUsecase interface {
	List() ([]categoryModel.Categories, error)
	Get(id uint) (*categoryModel.Categories, error)
	Create(category *categoryModel.Categories) error
	Update(id uint, category *categoryModel.Categories) (*categoryModel.Categories, error)
	Delete(id uint) error
}

type Usecase struct {
	repository categoryrepo.RepositoryInterface
}

func NewUsecase(repository categoryrepo.RepositoryInterface) CategoryUsecase {
	return &Usecase{repository: repository}
}

func (u *Usecase) List() ([]categoryModel.Categories, error) {
	return u.repository.List()
}

func (u *Usecase) Get(id uint) (*categoryModel.Categories, error) {
	category, err := u.repository.GetByID(id)
	if err != nil {
		return nil, err
	}
	return category, nil
}

func (u *Usecase) Create(category *categoryModel.Categories) error {
	category.CategoryName = strings.TrimSpace(category.CategoryName)
	if category.CategoryName == "" {
		return errCategoryNameRequired
	}
	return u.repository.Create(category)
}

func (u *Usecase) Update(id uint, category *categoryModel.Categories) (*categoryModel.Categories, error) {
	category.CategoryName = strings.TrimSpace(category.CategoryName)
	if category.CategoryName == "" {
		return nil, errCategoryNameRequired
	}

	if _, err := u.repository.GetByID(id); err != nil {
		return nil, err
	}

	category.ID = id
	if err := u.repository.Update(id, category); err != nil {
		return nil, err
	}

	return u.repository.GetByID(id)
}

func (u *Usecase) Delete(id uint) error {
	if _, err := u.repository.GetByID(id); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return err
		}
		return err
	}
	return u.repository.Delete(id)
}
