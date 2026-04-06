import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Users, ShoppingBag, DollarSign, 
  Globe, CreditCard, Filter, Download 
} from 'lucide-react';
import { SalesData, DashboardFilters, KPIStats } from '../types';
import { formatCurrency, formatNumber, cn } from '../lib/utils';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';

interface DashboardProps {
  data: SalesData[];
  filters: DashboardFilters;
  onFilterChange: (filters: DashboardFilters) => void;
}

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

export const Dashboard: React.FC<DashboardProps> = ({ data, filters, onFilterChange }) => {
  
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const dateMatch = (!filters.dateRange.start || item.Fecha >= filters.dateRange.start) &&
                        (!filters.dateRange.end || item.Fecha <= filters.dateRange.end);
      const countryMatch = filters.countries.length === 0 || filters.countries.includes(item.País);
      const channelMatch = filters.channels.length === 0 || filters.channels.includes(item.Canal);
      const salespersonMatch = filters.salespeople.length === 0 || filters.salespeople.includes(item.Vendedor);
      const productMatch = filters.products.length === 0 || filters.products.includes(item.Producto);
      const paymentMatch = filters.paymentMethods.length === 0 || filters.paymentMethods.includes(item['Formato de pago']);
      
      return dateMatch && countryMatch && channelMatch && salespersonMatch && productMatch && paymentMatch;
    });
  }, [data, filters]);

  const kpis = useMemo((): KPIStats => {
    const totalSales = filteredData.reduce((acc, curr) => acc + curr.Ventas, 0);
    const totalQuantity = filteredData.reduce((acc, curr) => acc + curr.Cantidad, 0);
    const totalTransactions = filteredData.length;
    const averageTicket = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    
    return { totalSales, totalQuantity, averageTicket, totalTransactions };
  }, [filteredData]);

  const salesByDate = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(item => {
      const dateKey = format(item.Fecha, 'yyyy-MM-dd');
      groups[dateKey] = (groups[dateKey] || 0) + item.Ventas;
    });
    return Object.entries(groups)
      .map(([date, sales]) => ({ date, sales }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredData]);

  const salesByCountry = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(item => {
      groups[item.País] = (groups[item.País] || 0) + item.Ventas;
    });
    return Object.entries(groups)
      .map(([country, sales]) => ({ name: country, value: sales }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  const salesByProduct = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(item => {
      groups[item.Producto] = (groups[item.Producto] || 0) + item.Ventas;
    });
    return Object.entries(groups)
      .map(([product, sales]) => ({ name: product, value: sales }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [filteredData]);

  const topCustomers = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(item => {
      groups[item.Cliente] = (groups[item.Cliente] || 0) + item.Ventas;
    });
    return Object.entries(groups)
      .map(([client, sales]) => ({ name: client, sales }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [filteredData]);

  const filterOptions = useMemo(() => {
    return {
      countries: Array.from(new Set(data.map(item => item.País))).sort(),
      channels: Array.from(new Set(data.map(item => item.Canal))).sort(),
      salespeople: Array.from(new Set(data.map(item => item.Vendedor))).sort(),
      products: Array.from(new Set(data.map(item => item.Producto))).sort(),
      paymentMethods: Array.from(new Set(data.map(item => item['Formato de pago']))).sort(),
    };
  }, [data]);

  const toggleFilter = (key: keyof DashboardFilters, value: string) => {
    const current = filters[key] as string[];
    const next = current.includes(value) 
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: next });
  };

  return (
    <div className="flex min-h-screen p-4 gap-4">
      {/* Sidebar */}
      <aside className="w-64 bg-dash-sidebar rounded-[2.5rem] p-8 flex flex-col gap-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-white" />
          </div>
          <div className="text-white">
            <h1 className="text-sm font-bold leading-tight uppercase">Análisis de</h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Ventas</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          <button className="sidebar-item active">
            <Globe className="w-5 h-5" />
            <span className="text-sm font-medium">Dashboard</span>
          </button>
          <button className="sidebar-item">
            <Users className="w-5 h-5" />
            <span className="text-sm font-medium">Clientes</span>
          </button>
          <button className="sidebar-item">
            <Filter className="w-5 h-5" />
            <span className="text-sm font-medium">Filtros</span>
          </button>
          <button className="sidebar-item">
            <CreditCard className="w-5 h-5" />
            <span className="text-sm font-medium">Pagos</span>
          </button>
        </nav>

        <div className="mt-auto space-y-4">
          <div className="grid grid-cols-4 gap-1">
            {['2025', '2026', '2027', '2028'].map(year => (
              <button key={year} className={cn(
                "text-[10px] py-1 rounded-md font-bold",
                year === '2026' ? "bg-dash-green text-white" : "text-slate-500 hover:text-slate-300"
              )}>
                {year}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'].map(month => (
              <button key={month} className="text-[10px] py-1 text-slate-500 hover:text-slate-300 font-bold">
                {month}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-6 overflow-hidden">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard 
            title="Ventas Totales" 
            value={formatCurrency(kpis.totalSales)} 
            icon={<DollarSign className="w-6 h-6" />}
            bgColor="bg-dash-cyan"
            trend="+12.5%"
          />
          <KPICard 
            title="Cantidad Vendida" 
            value={formatNumber(kpis.totalQuantity)} 
            icon={<ShoppingBag className="w-6 h-6" />}
            bgColor="bg-dash-green"
            trend="+8.2%"
          />
          <KPICard 
            title="Ticket Promedio" 
            value={formatCurrency(kpis.averageTicket)} 
            icon={<TrendingUp className="w-6 h-6" />}
            bgColor="bg-dash-blue"
            trend="+3.1%"
          />
          <KPICard 
            title="Transacciones" 
            value={formatNumber(kpis.totalTransactions)} 
            icon={<Users className="w-6 h-6" />}
            bgColor="bg-dash-bg"
            trend="+5.4%"
          />
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-bold text-slate-800">Evolución de Ventas</h3>
              <div className="flex gap-4 text-xs font-bold">
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-dash-orange"></div> Ventas</span>
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-dash-cyan"></div> Cantidad</span>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesByDate}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f09819" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f09819" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }}
                    tickFormatter={(val) => format(new Date(val), 'MMM', { locale: es }).toUpperCase()}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }}
                    tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(val: number) => [formatCurrency(val), 'Ventas']}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#f09819" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" dot={{ r: 4, fill: '#f09819', strokeWidth: 2, stroke: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Ventas por País</h3>
            <div className="h-[300px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesByCountry.slice(0, 5)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {salesByCountry.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Top Vendedores</h3>
            <div className="space-y-6">
              {filterOptions.salespeople.slice(0, 3).map((seller, idx) => {
                const sellerSales = filteredData.filter(d => d.Vendedor === seller).reduce((a, b) => a + b.Ventas, 0);
                const percentage = Math.round((sellerSales / kpis.totalSales) * 100);
                return (
                  <div key={seller} className="flex items-center gap-6">
                    <span className="text-xs font-bold text-slate-400 w-8">Top {idx + 1}</span>
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <Users className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-bold text-slate-700">{seller}</span>
                        <span className="text-sm font-bold text-slate-900">{formatCurrency(sellerSales)}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-dash-cyan transition-all duration-1000" 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 w-8">{percentage}%</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card p-8">
            <h3 className="text-lg font-bold text-slate-800 mb-8">Volumen de Ventas</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesByDate.slice(-12)}>
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#00d2ff" 
                    strokeWidth={3} 
                    dot={false}
                  />
                  <Tooltip />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Ene</span>
              <span>Jun</span>
              <span>Dic</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-auto py-6 text-center">
          <p className="text-[10px] text-white/40 font-bold tracking-[0.2em] uppercase">
            CREADO POR: ANYELA BEATRIZ HUARACHA ARIAS - CURSO DE EXCEL CON IA
          </p>
        </footer>
      </main>
    </div>
  );
};

const KPICard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend: string; bgColor: string }> = ({ title, value, icon, trend, bgColor }) => (
  <div className={cn("kpi-card", bgColor)}>
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">{title}</p>
        <h4 className="text-2xl font-bold">{value}</h4>
      </div>
      <div className="p-2 bg-white/20 rounded-lg">
        {icon}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="w-5 h-5 rounded-full border-2 border-white/20 bg-white/10"></div>
        ))}
      </div>
      <span className="text-[10px] font-bold">{trend} de crecimiento</span>
    </div>
  </div>
);
