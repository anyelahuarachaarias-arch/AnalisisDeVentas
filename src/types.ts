export interface SalesData {
  Cliente: string;
  País: string;
  Canal: string;
  'Formato de pago': string;
  Producto: string;
  Vendedor: string;
  Fecha: Date;
  Ventas: number;
  Cantidad: number;
}

export interface DashboardFilters {
  dateRange: { start: Date | null; end: Date | null };
  countries: string[];
  channels: string[];
  salespeople: string[];
  products: string[];
  paymentMethods: string[];
}

export interface KPIStats {
  totalSales: number;
  totalQuantity: number;
  averageTicket: number;
  totalTransactions: number;
}
