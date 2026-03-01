// internal/repository/product_repository.go
package repository

import (
	"github.com/aknafff07/ecommerce-backend/internal/entity" // Sesuaikan username
	"gorm.io/gorm"
)

type ProductRepository interface {
	Create(product *entity.Product) error
	FindAll() ([]entity.Product, error)
	FindBySlug(slug string) (*entity.Product, error)
	FindByID(id string) (*entity.Product, error)
	Update(product *entity.Product) error
	Delete(id string) error
	DeleteProductImages(productID string) error
}

type productRepository struct {
	db *gorm.DB
}

func NewProductRepository(db *gorm.DB) ProductRepository {
	return &productRepository{db}
}



func (r *productRepository) Create(product *entity.Product) error {
	// GORM otomatis akan meng-insert ke tabel products DAN product_images
	return r.db.Create(product).Error
}

func (r *productRepository) FindAll() ([]entity.Product, error) {
	var products []entity.Product
	// Preload("Images") akan melakukan LEFT JOIN otomatis ke tabel product_images
	err := r.db.Preload("Images").Find(&products).Error
	return products, err
}

func (r *productRepository) FindBySlug(slug string) (*entity.Product, error) {
	var product entity.Product
	err := r.db.Preload("Images").Where("slug = ?", slug).First(&product).Error
	if err != nil {
		return nil, err
	}
	return &product, nil
}

func (r *productRepository) FindByID(id string) (*entity.Product, error) {
	var product entity.Product
	err := r.db.Preload("Images").Where("id = ?", id).First(&product).Error
	return &product, err
}

func (r *productRepository) Update(product *entity.Product) error {
	return r.db.Save(product).Error
}

func (r *productRepository) Delete(id string) error {
	// GORM otomatis akan menghapus relasi di tabel product_images jika constraint OnDelete:CASCADE sudah diatur di entity
	return r.db.Where("id = ?", id).Delete(&entity.Product{}).Error
}

// PASTIKAN PARAMETER DI DALAM KURUNG MENGGUNAKAN 'string'
func (r *productRepository) DeleteProductImages(productID string) error {
	return r.db.Where("product_id = ?", productID).Delete(&entity.ProductImage{}).Error
}