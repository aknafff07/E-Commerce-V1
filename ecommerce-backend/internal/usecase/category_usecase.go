// internal/usecase/category_usecase.go
package usecase

import (
	"strings"

	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
)

type CategoryUseCase interface {
	CreateCategory(name string) (*entity.Category, error)
	GetAllCategories() ([]entity.Category, error)
	DeleteCategory(id int) error
}

type categoryUseCase struct {
	categoryRepo repository.CategoryRepository
}

func NewCategoryUseCase(categoryRepo repository.CategoryRepository) CategoryUseCase {
	return &categoryUseCase{categoryRepo}
}

func (u *categoryUseCase) CreateCategory(name string) (*entity.Category, error) {
	// Generate slug otomatis
	slug := strings.ToLower(strings.ReplaceAll(name, " ", "-"))
	
	category := &entity.Category{
		Name: name,
		Slug: slug,
	}

	err := u.categoryRepo.Create(category)
	if err != nil {
		return nil, err
	}
	return category, nil
}

func (u *categoryUseCase) DeleteCategory(id int) error {
	return u.categoryRepo.Delete(id)
}

func (u *categoryUseCase) GetAllCategories() ([]entity.Category, error) {
	return u.categoryRepo.FindAll()
}