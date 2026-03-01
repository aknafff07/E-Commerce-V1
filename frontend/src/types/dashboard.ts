// src/types/dashboard.ts

export interface MonthlySales {
  month: string;
  total: number;
}

export interface DashboardStats {
  total_revenue: number;
  total_users: number;
  total_orders: number;
  monthly_sales: MonthlySales[];
}

export interface DashboardResponse {
  message: string;
  data: DashboardStats;
}