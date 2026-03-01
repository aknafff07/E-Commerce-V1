// internal/middleware/auth_middleware.go
package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/aknafff07/ecommerce-backend/pkg/utils" // Sesuaikan dengan module kamu
)

// RequireAuth memastikan user sudah login (punya token valid)
func RequireAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Ambil header Authorization
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Authorization header is required"})
			return
		}

		// Format header harus "Bearer <token>"
		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token format"})
			return
		}

		tokenString := parts[1]

		// Validasi token
		claims, err := utils.ValidateToken(tokenString)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
			return
		}

		// Simpan data user ke context Gin agar bisa dipakai di Handler nanti
		c.Set("user_id", claims["user_id"])
		c.Set("role", claims["role"])

		c.Next() // Lanjut ke handler berikutnya
	}
}

// RequireAdmin memastikan user memiliki role 'admin'
func RequireAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Ambil role dari context yang di-set oleh RequireAuth
		role, exists := c.Get("role")
		if !exists || role != "admin" {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"error": "Access denied. Admin only."})
			return
		}

		c.Next()
	}
}