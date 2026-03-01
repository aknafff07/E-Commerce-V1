// internal/handler/product_handler.go
package handler

import (
	"fmt"
	"net/http"
	"path/filepath"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/aknafff07/ecommerce-backend/internal/entity"
	"github.com/aknafff07/ecommerce-backend/internal/usecase"
)

type ProductHandler struct {
	productUseCase usecase.ProductUseCase
}

func NewProductHandler(productUseCase usecase.ProductUseCase) *ProductHandler {
	return &ProductHandler{productUseCase}
}

func (h *ProductHandler) Create(c *gin.Context) {
	// 1. Parsing Form Data (Bukan JSON lagi)
	err := c.Request.ParseMultipartForm(32 << 20) // Maksimal 32 MB di memory
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Gagal memproses form data"})
		return
	}

	// 2. Ambil field teks dari form
	categoryID, _ := strconv.Atoi(c.PostForm("category_id"))
	price, _ := strconv.ParseInt(c.PostForm("price"), 10, 64)
	stock, _ := strconv.Atoi(c.PostForm("stock"))
	
	product := entity.Product{
		CategoryID:  categoryID,
		Name:        c.PostForm("name"),
		Description: c.PostForm("description"),
		Price:       price,
		Stock:       stock,
	}

	// 3. Handle Multiple Files Upload
	form, _ := c.MultipartForm()
	files := form.File["images"] // "images" adalah nama field di Postman/Frontend nanti

	var productImages []entity.ProductImage

	for i, file := range files {
		// Buat nama file unik: timestamp_namafileasli.jpg
		filename := fmt.Sprintf("%d_%s", time.Now().UnixNano(), filepath.Base(file.Filename))
		savePath := filepath.Join("public/uploads/products", filename)

		// Simpan file ke harddisk lokal
		if err := c.SaveUploadedFile(file, savePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan gambar"})
			return
		}

		// Masukkan ke array object gambar
		imageURL := "/public/uploads/products/" + filename
		isPrimary := false
		if i == 0 {
			isPrimary = true // Gambar pertama otomatis jadi gambar utama
		}

		productImages = append(productImages, entity.ProductImage{
			ImageURL:  imageURL,
			IsPrimary: isPrimary,
		})
	}

	// Masukkan array gambar ke object product
	product.Images = productImages

	// 4. Simpan ke database via UseCase
	if err := h.productUseCase.CreateProduct(&product); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Produk berhasil ditambahkan",
		"data":    product,
	})
}

func (h *ProductHandler) GetAll(c *gin.Context) {
	products, err := h.productUseCase.GetAllProducts()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data produk"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": products})
}

// Tambahkan fungsi baru ini di paling bawah:
func (h *ProductHandler) GetBySlug(c *gin.Context) {
	slug := c.Param("slug")
	product, err := h.productUseCase.GetProductBySlug(slug)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Produk tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": product})
}

func (h *ProductHandler) Update(c *gin.Context) {
	id := c.Param("id")
	
	// Logika mirip dengan Create, ambil dari FormData
	name := c.PostForm("name")
	categoryIDStr := c.PostForm("category_id")
	priceStr := c.PostForm("price")
	stockStr := c.PostForm("stock")
	description := c.PostForm("description")

	categoryID, _ := strconv.Atoi(categoryIDStr)
	price, _ := strconv.ParseInt(priceStr, 10, 64)
	stock, _ := strconv.Atoi(stockStr)

	reqProduct := &entity.Product{
		Name:        name,
		CategoryID:  categoryID,
		Price:       price,
		Stock:       stock,
		Description: description,
	}

	// Cek apakah ada file gambar baru yang diunggah
	var newImages []entity.ProductImage
	form, err := c.MultipartForm()
	if err == nil {
		files := form.File["images"]
		for i, file := range files {
			filename := fmt.Sprintf("%d-%s", time.Now().UnixNano(), file.Filename)
			filepath := fmt.Sprintf("public/uploads/products/%s", filename)
			
			if err := c.SaveUploadedFile(file, filepath); err == nil {
				newImages = append(newImages, entity.ProductImage{
					ImageURL:  fmt.Sprintf("/public/uploads/products/%s", filename),
					IsPrimary: i == 0,
				})
			}
		}
	}

	product, err := h.productUseCase.UpdateProduct(id, reqProduct, newImages)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Produk berhasil diperbarui", "data": product})
}

func (h *ProductHandler) Delete(c *gin.Context) {
	id := c.Param("id")
	err := h.productUseCase.DeleteProduct(id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus produk"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Produk berhasil dihapus"})
}