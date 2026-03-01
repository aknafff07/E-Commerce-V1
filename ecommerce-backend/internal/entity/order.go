// internal/entity/order.go
package entity

import "time"

type Order struct {
	ID              string      `gorm:"primaryKey;type:uuid;default:uuid_generate_v4()" json:"id"`
	UserID          string      `json:"user_id"`
	InvoiceNumber   string      `gorm:"unique" json:"invoice_number"`
	Status          string      `json:"status"` // pending, paid, shipped, completed, cancelled
	TotalAmount     int64       `json:"total_amount"`
	ShippingAddress string      `json:"shipping_address"`
	CreatedAt       time.Time   `json:"created_at"`
	UpdatedAt       time.Time   `json:"updated_at"`
	Items           []OrderItem `gorm:"foreignKey:OrderID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"items"`
}

type OrderItem struct {
	ID        int       `gorm:"primaryKey;autoIncrement" json:"id"`
	OrderID   string    `json:"order_id"`
	ProductID string    `json:"product_id"`
	Price     int64     `json:"price"` // Harga HARUS disalin kemari, agar kalau harga produk naik, history order tidak berubah
	Quantity  int       `json:"quantity"`
	CreatedAt time.Time `json:"created_at"`
	Product   Product   `gorm:"foreignKey:ProductID" json:"product"` // Untuk melihat detail produk saat get history order
}

// Struct khusus untuk response chart bulanan
type MonthlySales struct {
	Month string `json:"month"` // Format: "2026-01", "2026-02"
	Total int64  `json:"total"`
}

// Struct untuk menggabungkan semua data dashboard
type DashboardStats struct {
	TotalRevenue int64          `json:"total_revenue"`
	TotalUsers   int64          `json:"total_users"`
	TotalOrders  int64          `json:"total_orders"`
	MonthlySales []MonthlySales `json:"monthly_sales"`
}