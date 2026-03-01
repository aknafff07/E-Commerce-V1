// internal/usecase/dashboard_usecase.go
package usecase

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity" // Sesuaikan aknafff07-mu
	"github.com/aknafff07/ecommerce-backend/internal/repository"
)

type DashboardUseCase interface {
	GetDashboardStats() (*entity.DashboardStats, error)
}

type dashboardUseCase struct {
	userRepo  repository.UserRepository
	orderRepo repository.OrderRepository
}

func NewDashboardUseCase(userRepo repository.UserRepository, orderRepo repository.OrderRepository) DashboardUseCase {
	return &dashboardUseCase{userRepo, orderRepo}
}

func (u *dashboardUseCase) GetDashboardStats() (*entity.DashboardStats, error) {
	// Ambil data secara paralel atau berurutan (kita pakai berurutan agar simpel)
	totalUsers, _ := u.userRepo.CountCustomers()
	totalOrders, _ := u.orderRepo.CountAllOrders()
	totalRevenue, _ := u.orderRepo.CalculateTotalRevenue()
	monthlySales, _ := u.orderRepo.GetMonthlySales()

	stats := &entity.DashboardStats{
		TotalUsers:   totalUsers,
		TotalOrders:  totalOrders,
		TotalRevenue: totalRevenue,
		MonthlySales: monthlySales,
	}

	return stats, nil
}