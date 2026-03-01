// internal/repository/category_repository.go
package repository

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity" // Sesuaikan username-mu
	"gorm.io/gorm"
)

type CategoryRepository interface {
	FindAll() ([]entity.Category, error)
	Create(category *entity.Category) error
	Delete(id int) error
}

type categoryRepository struct {
	db *gorm.DB
}

func NewCategoryRepository(db *gorm.DB) CategoryRepository {
	return &categoryRepository{db}
}

func (r *categoryRepository) Create(category *entity.Category) error {
	return r.db.Create(category).Error
}

func (r *categoryRepository) FindAll() ([]entity.Category, error) {
	var categories []entity.Category
	err := r.db.Find(&categories).Error
	return categories, err
}

func (r *categoryRepository) Delete(id int) error {
	return r.db.Where("id = ?", id).Delete(&entity.Category{}).Error
}