// internal/entity/product.go
package entity

import "time"

type Product struct {
	ID          string         `gorm:"primaryKey;type:uuid;default:uuid_generate_v4()" json:"id"`
	CategoryID  int            `json:"category_id"`
	Name        string         `json:"name"`
	Slug        string         `gorm:"unique" json:"slug"`
	Description string         `json:"description"`
	Price       int64          `json:"price"`
	Stock       int            `json:"stock"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	Images      []ProductImage `gorm:"foreignKey:ProductID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE;" json:"images"` // Relasi Has-Many
}

type ProductImage struct {
	ID        int       `gorm:"primaryKey;autoIncrement" json:"id"`
	ProductID string    `json:"product_id"`
	ImageURL  string    `json:"image_url"`
	IsPrimary bool      `json:"is_primary"`
	CreatedAt time.Time `json:"created_at"`
}