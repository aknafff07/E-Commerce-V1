// internal/handler/dashboard_handler.go
package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/aknafff07/ecommerce-backend/internal/usecase"
)

type DashboardHandler struct {
	dashboardUseCase usecase.DashboardUseCase
}

func NewDashboardHandler(dashboardUseCase usecase.DashboardUseCase) *DashboardHandler {
	return &DashboardHandler{dashboardUseCase}
}

func (h *DashboardHandler) GetStats(c *gin.Context) {
	stats, err := h.dashboardUseCase.GetDashboardStats()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data statistik"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Berhasil mengambil data dashboard",
		"data":    stats,
	})
}