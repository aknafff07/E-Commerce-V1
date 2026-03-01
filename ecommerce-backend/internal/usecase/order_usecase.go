// internal/usecase/order_usecase.go
package usecase

import (
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
)

type OrderUseCase interface {
	Checkout(userID string, shippingAddress string) (*entity.Order, error)
	GetMyOrders(userID string) ([]entity.Order, error)

	GetAllOrdersAdmin(statusFilter string) ([]entity.Order, error)
	UpdateOrderStatus(orderID string, status string) (*entity.Order, error)
}

type orderUseCase struct {
	orderRepo repository.OrderRepository
	cartRepo  repository.CartRepository
}

// Kita butuh cartRepo juga di sini untuk mengecek isi keranjang sebelum checkout
func NewOrderUseCase(orderRepo repository.OrderRepository, cartRepo repository.CartRepository) OrderUseCase {
	return &orderUseCase{orderRepo, cartRepo}
}

func (u *orderUseCase) Checkout(userID string, shippingAddress string) (*entity.Order, error) {
	// 1. Ambil keranjang user
	cart, err := u.cartRepo.FindByUserID(userID)
	if err != nil || cart == nil || len(cart.Items) == 0 {
		return nil, errors.New("keranjang kosong atau tidak ditemukan")
	}

	// 2. Hitung total harga & siapkan Order Items
	var totalAmount int64 = 0
	var orderItems []entity.OrderItem

	for _, item := range cart.Items {
		// Asumsi product selalu ada karena relasi DB
		subTotal := item.Product.Price * int64(item.Quantity)
		totalAmount += subTotal

		orderItems = append(orderItems, entity.OrderItem{
			ProductID: item.ProductID,
			Price:     item.Product.Price, // Kunci harga saat ini!
			Quantity:  item.Quantity,
		})
	}

	// 3. Generate Data Order Utama
	orderID := uuid.New().String()
	// Format Invoice: INV-YYYYMMDD-UUIDSingkat
	dateStr := time.Now().Format("20060102")
	shortUUID := strings.Split(orderID, "-")[0]
	invoiceNumber := fmt.Sprintf("INV-%s-%s", dateStr, strings.ToUpper(shortUUID))

	order := &entity.Order{
		ID:              orderID,
		UserID:          userID,
		InvoiceNumber:   invoiceNumber,
		Status:          "pending", // Default status belum dibayar
		TotalAmount:     totalAmount,
		ShippingAddress: shippingAddress,
		Items:           orderItems,
	}

	// 4. Eksekusi Transaction di Repository
	err = u.orderRepo.CreateOrderTransaction(order, cart.ID)
	if err != nil {
		return nil, err
	}

	return order, nil
}

func (u *orderUseCase) GetMyOrders(userID string) ([]entity.Order, error) {
	return u.orderRepo.FindByUserID(userID)
}

func (u *orderUseCase) GetAllOrdersAdmin(statusFilter string) ([]entity.Order, error) {
	return u.orderRepo.FindAll(statusFilter)
}

func (u *orderUseCase) UpdateOrderStatus(orderID string, status string) (*entity.Order, error) {
	// Validasi status yang diizinkan
	validStatuses := map[string]bool{
		"pending": true, "paid": true, "shipped": true, "completed": true, "cancelled": true,
	}
	if !validStatuses[status] {
		return nil, errors.New("status pesanan tidak valid")
	}

	// Cari order-nya dulu
	order, err := u.orderRepo.FindByID(orderID)
	if err != nil {
		return nil, errors.New("pesanan tidak ditemukan")
	}

	// Update status
	order.Status = status
	err = u.orderRepo.Update(order)
	if err != nil {
		return nil, err
	}

	return order, nil
}