// internal/usecase/cart_usecase.go
package usecase

import (
	"errors"

	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
	"gorm.io/gorm"
)

type CartUseCase interface {
	AddToCart(userID, productID string, quantity int) error
	GetMyCart(userID string) (*entity.Cart, error)
	RemoveFromCart(userID string, itemID int) error
	UpdateCartItemQuantity(userID string, itemID int, quantity int) error
}

type cartUseCase struct {
	cartRepo repository.CartRepository
}

func NewCartUseCase(cartRepo repository.CartRepository) CartUseCase {
	return &cartUseCase{cartRepo}
}

func (u *cartUseCase) AddToCart(userID, productID string, quantity int) error {
	if quantity <= 0 {
		return errors.New("kuantitas harus lebih dari 0")
	}

	// 1. Cek apakah user sudah punya keranjang
	cart, err := u.cartRepo.FindByUserID(userID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Jika belum punya, buatkan keranjang baru
			cart = &entity.Cart{UserID: userID}
			if err := u.cartRepo.CreateCart(cart); err != nil {
				return err
			}
		} else {
			return err
		}
	}

	// 2. Cek apakah produk sudah ada di dalam keranjang
	cartItem, err := u.cartRepo.FindItemByCartAndProduct(cart.ID, productID)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Jika produk belum ada, buat item baru
			newItem := &entity.CartItem{
				CartID:    cart.ID,
				ProductID: productID,
				Quantity:  quantity,
			}
			return u.cartRepo.CreateCartItem(newItem)
		}
		return err
	}

	// 3. Jika produk sudah ada, tambahkan quantity-nya
	cartItem.Quantity += quantity
	return u.cartRepo.UpdateCartItem(cartItem)
}

func (u *cartUseCase) GetMyCart(userID string) (*entity.Cart, error) {
	return u.cartRepo.FindByUserID(userID)
}

func (u *cartUseCase) RemoveFromCart(userID string, itemID int) error {
	// Ambil data keranjang user
	cart, err := u.cartRepo.FindByUserID(userID)
	if err != nil {
		return errors.New("keranjang tidak ditemukan")
	}

	// Cek apakah item ini benar-benar ada dan milik keranjang user ini
	item, err := u.cartRepo.FindCartItemByID(itemID)
	if err != nil {
		return errors.New("item tidak ditemukan")
	}

	if item.CartID != cart.ID {
		return errors.New("unauthorized: item bukan milik anda")
	}

	return u.cartRepo.DeleteCartItem(itemID)
}

func (u *cartUseCase) UpdateCartItemQuantity(userID string, itemID int, quantity int) error {
	// Jika user mengurangi kuantitas jadi 0, hapus itemnya
	if quantity <= 0 {
		return u.RemoveFromCart(userID, itemID)
	}

	cart, err := u.cartRepo.FindByUserID(userID)
	if err != nil { return err }

	item, err := u.cartRepo.FindCartItemByID(itemID)
	if err != nil { return err }

	if item.CartID != cart.ID {
		return errors.New("unauthorized: item bukan milik anda")
	}

	// Update angka quantity
	item.Quantity = quantity
	return u.cartRepo.UpdateCartItem(item)
}