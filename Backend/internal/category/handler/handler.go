package handler

import (
	"errors"
	"net/http"
	"strconv"

	"ticket-system-api/internal/category/usecase"
	"ticket-system-api/middleware"
	categoryModel "ticket-system-api/models"
	"ticket-system-api/responses"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type CategoryHandler struct {
	categoryUsecase usecase.CategoryUsecase
}

func NewCategoryHandler(categoryUsecase usecase.CategoryUsecase) *CategoryHandler {
	return &CategoryHandler{categoryUsecase: categoryUsecase}
}

// admin superadmin and user can access
func (h *CategoryHandler) GetCategory(c *gin.Context) {
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}
	id, err := parseCategoryID(c)
	if err != nil {
		responses.BadRequest(c, "invalid category id")
		return
	}
	category, err := h.categoryUsecase.Get(id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			responses.NotFound(c, "category not found")
			return
		}
		responses.Error(c, "INTERNAL_ERROR", "unable to get category", err)
		return
	}
	utils.Success(c, http.StatusOK, category)
}

func (h *CategoryHandler) CreateCategory(c *gin.Context) {
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	if !middleware.IsAdminOrSuperadmin(c) {
		responses.Forbidden(c, "forbidden no permission to access")
		return
	}

	var category categoryModel.Categories
	if err := c.ShouldBindJSON(&category); err != nil {
		responses.ValidationError(c, err)
		return
	}

	if err := h.categoryUsecase.Create(&category); err != nil {
		if err.Error() == "category name is required" {
			responses.BadRequest(c, err.Error())
			return
		}
		responses.Error(c, "INTERNAL_ERROR", "unable to create category", err)
		return
	}

	utils.Success(c, http.StatusCreated, category)
}

func (h *CategoryHandler) DeleteCategory(c *gin.Context) {
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	if !middleware.IsAdminOrSuperadmin(c) {
		responses.Forbidden(c, "forbidden no permission to access")
		return
	}

	id, err := parseCategoryID(c)
	if err != nil {
		responses.BadRequest(c, "invalid category id")
		return
	}

	if err := h.categoryUsecase.Delete(id); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			responses.NotFound(c, "category not found")
			return
		}
		responses.Error(c, "INTERNAL_ERROR", "unable to delete category", err)
		return
	}

	utils.Success(c, http.StatusOK, gin.H{"deleted": true, "categoryId": id})
}

func (h *CategoryHandler) UpdateCategory(c *gin.Context) {
	id, err := parseCategoryID(c)
	if err != nil {
		responses.BadRequest(c, "invalid category id")
		return
	}

	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}

	if !middleware.IsAdminOrSuperadmin(c) {
		responses.Forbidden(c, "forbidden no permission to access")
		return
	}

	var category categoryModel.Categories
	if err := c.ShouldBindJSON(&category); err != nil {
		responses.ValidationError(c, err)
		return
	}

	updatedCategory, err := h.categoryUsecase.Update(id, &category)
	if err != nil {
		if _, ok := middleware.CurrentUserID(c); !ok {
			responses.Unauthorized(c, "unauthorized")
			return
		}

		if !middleware.IsAdminOrSuperadmin(c) {
			responses.Forbidden(c, "forbidden no permission to access")
			return
		}
		if errors.Is(err, gorm.ErrRecordNotFound) {
			responses.NotFound(c, "category not found")
			return
		}
		if err.Error() == "category name is required" {
			responses.BadRequest(c, err.Error())
			return
		}
		responses.Error(c, "INTERNAL_ERROR", "unable to update category", err)
		return
	}

	utils.Success(c, http.StatusOK, updatedCategory)
}

func (h *CategoryHandler) ListAllCategories(c *gin.Context) {
	categories, err := h.categoryUsecase.List()
	if _, ok := middleware.CurrentUserID(c); !ok {
		responses.Unauthorized(c, "unauthorized")
		return
	}
	if err != nil {
		responses.Error(c, "INTERNAL_ERROR", "unable to load category list", err)
		return
	}

	utils.Success(c, http.StatusOK, categories)
}

func parseCategoryID(c *gin.Context) (uint, error) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		return 0, err
	}
	return uint(id), nil
}
