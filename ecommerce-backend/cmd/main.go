package main

import (
	"log"
	"os"

	"github.com/gin-contrib/cors"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	// Sesuaikan "username" dengan nama module di go.mod kamu
	"github.com/aknafff07/ecommerce-backend/config"
	"github.com/aknafff07/ecommerce-backend/internal/handler"
	"github.com/aknafff07/ecommerce-backend/internal/middleware"
	"github.com/aknafff07/ecommerce-backend/internal/repository"
	"github.com/aknafff07/ecommerce-backend/internal/usecase"
)

func main() {
	// 1. Load file .env
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	// 2. Inisialisasi Database
	db := config.ConnectDatabase()
	_ = db // Nanti kita akan passing db ini ke Repository

	// 3. Setup Gin Router
	router := gin.Default()
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173"} // Izinkan akses dari React
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Authorization"}
	router.Use(cors.New(config))

	// Route Test / Health Check
	router.GET("/api/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "success",
			"message": "E-Commerce API is running smoothly 🚀",
		})
	})

	// 4. Jalankan Server
	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server berjalan di http://localhost:%s\n", port)

	// Setup Clean Architecture Layers
	userRepo := repository.NewUserRepository(db)
	userUseCase := usecase.NewUserUseCase(userRepo)
	userHandler := handler.NewUserHandler(userUseCase)

	// Setup Category Layers (taruh di bawah setup user)
	categoryRepo := repository.NewCategoryRepository(db)
	categoryUseCase := usecase.NewCategoryUseCase(categoryRepo)
	categoryHandler := handler.NewCategoryHandler(categoryUseCase)

	router.Static("/public", "./public")

	// 2. Setup Product Layers
	productRepo := repository.NewProductRepository(db)
	productUseCase := usecase.NewProductUseCase(productRepo)
	productHandler := handler.NewProductHandler(productUseCase)

	// Setup Cart Layers
	cartRepo := repository.NewCartRepository(db)
	cartUseCase := usecase.NewCartUseCase(cartRepo)
	cartHandler := handler.NewCartHandler(cartUseCase)

	orderRepo := repository.NewOrderRepository(db)
	orderUseCase := usecase.NewOrderUseCase(orderRepo, cartRepo)
	orderHandler := handler.NewOrderHandler(orderUseCase)

	dashboardUseCase := usecase.NewDashboardUseCase(userRepo, orderRepo)
	dashboardHandler := handler.NewDashboardHandler(dashboardUseCase)

	// Tambahkan Route baru
	api := router.Group("/api")
	{
		// Public Routes (Siapa saja bisa akses)
		api.POST("/register", userHandler.Register)
		api.POST("/login", userHandler.Login)

		// Protected Routes (Harus Login / Bawa Token)
		protected := api.Group("/")
		protected.Use(middleware.RequireAuth())
		{
			// Contoh route untuk profile user
			protected.GET("/profile", func(c *gin.Context) {
				userID := c.MustGet("user_id").(string)
				role := c.MustGet("role").(string)

				c.JSON(200, gin.H{
					"message": "Selamat datang di area privat!",
					"user_id": userID,
					"role":    role,
				})
			})

			protected.POST("/cart", cartHandler.AddItem)
			protected.GET("/cart", cartHandler.GetCart)
			protected.DELETE("/cart/:item_id", cartHandler.RemoveItem)
			protected.PUT("/cart/:item_id", cartHandler.UpdateQuantity)

			// Route Checkout & Order History
			protected.POST("/checkout", orderHandler.Checkout)
			protected.GET("/orders", orderHandler.GetMyOrders)

			
		}

		api.GET("/categories", categoryHandler.GetAll)

		api.GET("/products", productHandler.GetAll)

		api.GET("/products/:slug", productHandler.GetBySlug)

		// Admin Only Routes (Harus Login DAN Role-nya Admin)
		admin := api.Group("/admin")
		admin.Use(middleware.RequireAuth(), middleware.RequireAdmin())
		{
			// Nanti CRUD Product akan masuk ke sini
			// admin.GET("/dashboard", func(c *gin.Context) {
			//     c.JSON(200, gin.H{"message": "Selamat datang di Dashboard Admin!"})
			// })
			admin.POST("/categories", categoryHandler.Create)
			admin.DELETE("/categories/:id", categoryHandler.Delete)
			admin.POST("/products", productHandler.Create)

			// Route Manajemen Order Admin
			admin.GET("/orders", orderHandler.GetAllOrdersAdmin)
			admin.PUT("/orders/:id/status", orderHandler.UpdateOrderStatus)

			admin.PUT("/products/:id", productHandler.Update)
			admin.DELETE("/products/:id", productHandler.Delete)

			admin.GET("/dashboard", dashboardHandler.GetStats)
		}
	}

	router.Run(":" + port)
}
