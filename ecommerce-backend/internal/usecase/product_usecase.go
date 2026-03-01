// internal/usecase/product_usecase.go
package usecase

import (
	"strings"
	"errors"

	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
	"github.com/google/uuid"
)

type ProductUseCase interface {
	CreateProduct(req *entity.Product) error
	GetAllProducts() ([]entity.Product, error)
	GetProductBySlug(slug string) (*entity.Product, error)
	UpdateProduct(id string, req *entity.Product, newImages []entity.ProductImage) (*entity.Product, error)
	DeleteProduct(id string) error
}

type productUseCase struct {
	productRepo repository.ProductRepository
}

func NewProductUseCase(productRepo repository.ProductRepository) ProductUseCase {
	return &productUseCase{productRepo}
}

func (u *productUseCase) CreateProduct(product *entity.Product) error {
	// Generate UUID secara manual di backend agar kita bisa me-return ID-nya langsung
	product.ID = uuid.New().String()

	// Buat slug: "Sepatu Nike Air" -> "sepatu-nike-air-uuid"
	slug := strings.ToLower(product.Name)
	slug = strings.ReplaceAll(slug, " ", "-")
	product.Slug = slug + "-" + strings.Split(product.ID, "-")[0] // Tambahkan sedikit string unik

	return u.productRepo.Create(product)
}

func (u *productUseCase) GetAllProducts() ([]entity.Product, error) {
	return u.productRepo.FindAll()
}

func (u *productUseCase) GetProductBySlug(slug string) (*entity.Product, error) {
	return u.productRepo.FindBySlug(slug)
}

func (u *productUseCase) UpdateProduct(id string, req *entity.Product, newImages []entity.ProductImage) (*entity.Product, error) {
	product, err := u.productRepo.FindByID(id)
	if err != nil {
		return nil, errors.New("produk tidak ditemukan")
	}

	// Update field teks
	product.Name = req.Name
	product.CategoryID = req.CategoryID
	product.Description = req.Description
	product.Price = req.Price
	product.Stock = req.Stock
	// Slug bisa diupdate atau dibiarkan tetap. Kita biarkan tetap untuk amannya SEO.

	// Jika ada gambar baru, kita ganti gambar lamanya
	if len(newImages) > 0 {
		// Hapus gambar lama dari DB (Opsional: file fisiknya juga bisa dihapus pakai os.Remove)
		u.productRepo.DeleteProductImages(id) // Asumsi fungsi ini bisa dibuat, atau biarkan GORM replace
		product.Images = newImages
	}

	err = u.productRepo.Update(product)
	return product, err
}

func (u *productUseCase) DeleteProduct(id string) error {
	return u.productRepo.Delete(id)
}