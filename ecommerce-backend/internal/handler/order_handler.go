// internal/handler/order_handler.go
package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/aknafff07/ecommerce-backend/internal/usecase"
)

type OrderHandler struct {
	orderUseCase usecase.OrderUseCase
}

func NewOrderHandler(orderUseCase usecase.OrderUseCase) *OrderHandler {
	return &OrderHandler{orderUseCase}
}

type CheckoutRequest struct {
	ShippingAddress string `json:"shipping_address" binding:"required"`
}

func (h *OrderHandler) Checkout(c *gin.Context) {
	var req CheckoutRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Alamat pengiriman wajib diisi"})
		return
	}

	userID := c.MustGet("user_id").(string)

	order, err := h.orderUseCase.Checkout(userID, req.ShippingAddress)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Checkout berhasil, pesanan sedang diproses",
		"data":    order,
	})
}

func (h *OrderHandler) GetMyOrders(c *gin.Context) {
	userID := c.MustGet("user_id").(string)

	orders, err := h.orderUseCase.GetMyOrders(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil riwayat pesanan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": orders})
}

type UpdateStatusRequest struct {
	Status string `json:"status" binding:"required"`
}

// Tambahkan method ini di paling bawah:
func (h *OrderHandler) GetAllOrdersAdmin(c *gin.Context) {
	// Ambil query parameter ?status=... (opsional)
	statusFilter := c.Query("status")

	orders, err := h.orderUseCase.GetAllOrdersAdmin(statusFilter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data pesanan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": orders})
}

func (h *OrderHandler) UpdateOrderStatus(c *gin.Context) {
	orderID := c.Param("id") // Ambil ID dari URL path
	
	var req UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Status wajib diisi"})
		return
	}

	order, err := h.orderUseCase.UpdateOrderStatus(orderID, req.Status)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Status pesanan berhasil diperbarui",
		"data":    order,
	})
}