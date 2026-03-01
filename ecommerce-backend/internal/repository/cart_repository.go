// internal/repository/cart_repository.go
package repository

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity" // Sesuaikan username-mu
	"gorm.io/gorm"
)

type CartRepository interface {
	FindByUserID(userID string) (*entity.Cart, error)
	CreateCart(cart *entity.Cart) error
	FindItemByCartAndProduct(cartID, productID string) (*entity.CartItem, error)
	CreateCartItem(item *entity.CartItem) error
	UpdateCartItem(item *entity.CartItem) error
	FindCartItemByID(itemID int) (*entity.CartItem, error)
	DeleteCartItem(itemID int) error
}

type cartRepository struct {
	db *gorm.DB
}

func NewCartRepository(db *gorm.DB) CartRepository {
	return &cartRepository{db}
}

func (r *cartRepository) FindByUserID(userID string) (*entity.Cart, error) {
	var cart entity.Cart
	// Preload Items dan Preload Product di dalam Items
	err := r.db.Preload("Items").Preload("Items.Product").Preload("Items.Product.Images").Where("user_id = ?", userID).First(&cart).Error
	if err != nil {
		return nil, err
	}
	return &cart, nil
}

func (r *cartRepository) CreateCart(cart *entity.Cart) error {
	return r.db.Create(cart).Error
}

func (r *cartRepository) FindItemByCartAndProduct(cartID, productID string) (*entity.CartItem, error) {
	var item entity.CartItem
	err := r.db.Where("cart_id = ? AND product_id = ?", cartID, productID).First(&item).Error
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *cartRepository) CreateCartItem(item *entity.CartItem) error {
	return r.db.Create(item).Error
}

func (r *cartRepository) UpdateCartItem(item *entity.CartItem) error {
	return r.db.Save(item).Error
}

func (r *cartRepository) FindCartItemByID(itemID int) (*entity.CartItem, error) {
	var item entity.CartItem
	err := r.db.Where("id = ?", itemID).First(&item).Error
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *cartRepository) DeleteCartItem(itemID int) error {
	return r.db.Where("id = ?", itemID).Delete(&entity.CartItem{}).Error
}