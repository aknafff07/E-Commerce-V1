// internal/handler/cart_handler.go
package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/aknafff07/ecommerce-backend/internal/usecase"
)

type CartHandler struct {
	cartUseCase usecase.CartUseCase
}

func NewCartHandler(cartUseCase usecase.CartUseCase) *CartHandler {
	return &CartHandler{cartUseCase}
}

type AddToCartRequest struct {
	ProductID string `json:"product_id" binding:"required"`
	Quantity  int    `json:"quantity" binding:"required,min=1"`
}

func (h *CartHandler) AddItem(c *gin.Context) {
	var req AddToCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Ambil user_id dari middleware
	userID := c.MustGet("user_id").(string)

	err := h.cartUseCase.AddToCart(userID, req.ProductID, req.Quantity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Berhasil menambahkan produk ke keranjang"})
}

func (h *CartHandler) GetCart(c *gin.Context) {
	userID := c.MustGet("user_id").(string)

	cart, err := h.cartUseCase.GetMyCart(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Keranjang kosong atau tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": cart})
}

type UpdateQuantityRequest struct {
	Quantity int `json:"quantity" binding:"required"`
}

// 2. Tambahkan fungsi handler ini:
func (h *CartHandler) RemoveItem(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	itemIDStr := c.Param("item_id")
	itemID, _ := strconv.Atoi(itemIDStr)

	err := h.cartUseCase.RemoveFromCart(userID, itemID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Item berhasil dihapus"})
}

func (h *CartHandler) UpdateQuantity(c *gin.Context) {
	userID := c.MustGet("user_id").(string)
	itemIDStr := c.Param("item_id")
	itemID, _ := strconv.Atoi(itemIDStr)

	var req UpdateQuantityRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Kuantitas tidak valid"})
		return
	}

	err := h.cartUseCase.UpdateCartItemQuantity(userID, itemID, req.Quantity)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Kuantitas berhasil diupdate"})
}