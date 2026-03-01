// internal/repository/user_repository.go
package repository

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity" // Sesuaikan username-mu
	"gorm.io/gorm"
)

type UserRepository interface {
	Create(user *entity.User) error
	FindByEmail(email string) (*entity.User, error)
	CountCustomers() (int64, error)
}

type userRepository struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
	return &userRepository{db}
}

func (r *userRepository) Create(user *entity.User) error {
	return r.db.Create(user).Error
}

func (r *userRepository) FindByEmail(email string) (*entity.User, error) {
	var user entity.User
	err := r.db.Where("email = ?", email).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// 2. Tambahkan implementasinya di paling bawah
func (r *userRepository) CountCustomers() (int64, error) {
	var count int64
	// Hitung hanya user yang role-nya 'customer'
	err := r.db.Model(&entity.User{}).Where("role = ?", "customer").Count(&count).Error
	return count, err
}