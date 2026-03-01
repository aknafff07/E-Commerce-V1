// internal/repository/order_repository.go
package repository

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"gorm.io/gorm"
)

type OrderRepository interface {
	CreateOrderTransaction(order *entity.Order, cartID string) error
	FindByUserID(userID string) ([]entity.Order, error)

	FindAll(statusFilter string) ([]entity.Order, error)
	FindByID(orderID string) (*entity.Order, error)
	Update(order *entity.Order) error

	CountAllOrders() (int64, error)
	CalculateTotalRevenue() (int64, error)
	GetMonthlySales() ([]entity.MonthlySales, error)
}

type orderRepository struct {
	db *gorm.DB
}

func NewOrderRepository(db *gorm.DB) OrderRepository {
	return &orderRepository{db}
}

func (r *orderRepository) CreateOrderTransaction(order *entity.Order, cartID string) error {
	// Memulai Database Transaction
	return r.db.Transaction(func(tx *gorm.DB) error {
		// 1. Simpan Order & Order Items (GORM otomatis menyimpan relasinya)
		if err := tx.Create(order).Error; err != nil {
			return err // Akan me-rollback otomatis
		}

		// 2. Hapus Cart Items berdasarkan cart_id
		if err := tx.Where("cart_id = ?", cartID).Delete(&entity.CartItem{}).Error; err != nil {
			return err // Akan me-rollback otomatis
		}

		// 3. Hapus Cart itu sendiri
		if err := tx.Where("id = ?", cartID).Delete(&entity.Cart{}).Error; err != nil {
			return err // Akan me-rollback otomatis
		}

		// Jika semua berhasil, return nil (otomatis di-Commit)
		return nil
	})
}

func (r *orderRepository) FindByUserID(userID string) ([]entity.Order, error) {
	var orders []entity.Order
	err := r.db.Preload("Items").Preload("Items.Product").Where("user_id = ?", userID).Order("created_at desc").Find(&orders).Error
	return orders, err
}

func (r *orderRepository) FindAll(statusFilter string) ([]entity.Order, error) {
	var orders []entity.Order
	query := r.db.Preload("Items").Preload("Items.Product").Order("created_at desc")
	
	// Jika admin mengirimkan filter status (misal: ?status=pending)
	if statusFilter != "" {
		query = query.Where("status = ?", statusFilter)
	}

	err := query.Find(&orders).Error
	return orders, err
}

func (r *orderRepository) FindByID(orderID string) (*entity.Order, error) {
	var order entity.Order
	err := r.db.Preload("Items").Preload("Items.Product").Where("id = ?", orderID).First(&order).Error
	if err != nil {
		return nil, err
	}
	return &order, nil
}

func (r *orderRepository) Update(order *entity.Order) error {
	return r.db.Save(order).Error
}

// 2. Tambahkan implementasinya di paling bawah
func (r *orderRepository) CountAllOrders() (int64, error) {
	var count int64
	err := r.db.Model(&entity.Order{}).Count(&count).Error
	return count, err
}

func (r *orderRepository) CalculateTotalRevenue() (int64, error) {
	var total int64
	// Hanya hitung pesanan yang sudah dibayar atau selesai
	err := r.db.Model(&entity.Order{}).
		Where("status IN ?", []string{"paid", "shipped", "completed"}).
		Select("COALESCE(SUM(total_amount), 0)").Scan(&total).Error
	return total, err
}

func (r *orderRepository) GetMonthlySales() ([]entity.MonthlySales, error) {
	var sales []entity.MonthlySales
	// Query spesifik PostgreSQL untuk mengelompokkan data berdasarkan Bulan & Tahun
	err := r.db.Model(&entity.Order{}).
		Select("to_char(created_at, 'YYYY-MM') as month, COALESCE(SUM(total_amount), 0) as total").
		Where("status IN ?", []string{"paid", "shipped", "completed"}).
		Group("month").
		Order("month ASC").
		Limit(6). // Ambil 6 bulan terakhir saja
		Scan(&sales).Error
	return sales, err
}