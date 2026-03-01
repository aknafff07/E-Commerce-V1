// internal/usecase/user_usecase.go
package usecase

import (
	"errors"

	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
	"github.com/aknafff07/ecommerce-backend/pkg/utils"
	"golang.org/x/crypto/bcrypt"
)

type UserUseCase interface {
	Register(name, email, password string) (*entity.User, error)
	Login(email, password string) (string, *entity.User, error)
}

type userUseCase struct {
	userRepo repository.UserRepository
}

func NewUserUseCase(userRepo repository.UserRepository) UserUseCase {
	return &userUseCase{userRepo}
}

func (u *userUseCase) Register(name, email, password string) (*entity.User, error) {
	// Cek apakah email sudah terdaftar
	existingUser, _ := u.userRepo.FindByEmail(email)
	if existingUser != nil {
		return nil, errors.New("email sudah terdaftar")
	}

	// Hash password menggunakan bcrypt
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	// Buat object user
	user := &entity.User{
		Name:         name,
		Email:        email,
		PasswordHash: string(hashedPassword),
		Role:         "customer", // Default role saat register
	}

	// Simpan via repository
	err = u.userRepo.Create(user)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (u *userUseCase) Login(email, password string) (string, *entity.User, error) {
	// 1. Cari user berdasarkan email
	user, err := u.userRepo.FindByEmail(email)
	if err != nil {
		return "", nil, errors.New("email atau password salah") // Jangan beritahu secara spesifik email yang salah untuk keamanan
	}

	// 2. Bandingkan password plain dengan hash di database
	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password))
	if err != nil {
		return "", nil, errors.New("email atau password salah")
	}

	// 3. Generate JWT Token
	// Sesuaikan path import "github.com/username/ecommerce-backend/pkg/utils"
	token, err := utils.GenerateToken(user.ID, user.Role)
	if err != nil {
		return "", nil, err
	}

	return token, user, nil
}