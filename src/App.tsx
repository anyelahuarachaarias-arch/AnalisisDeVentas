import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { SalesData, DashboardFilters } from './types';
import { BarChart3, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_FILTERS: DashboardFilters = {
  dateRange: { start: null, end: null },
  countries: [],
  channels: [],
  salespeople: [],
  products: [],
  paymentMethods: [],
};

export default function App() {
  const [data, setData] = useState<SalesData[] | null>(null);
  const [filters, setFilters] = useState<DashboardFilters>(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = useState(false);

  const handleDataLoaded = (newData: SalesData[]) => {
    setIsLoading(true);
    // Simulate processing time for better UX
    setTimeout(() => {
      setData(newData);
      setIsLoading(false);
    }, 800);
  };

  const resetData = () => {
    setData(null);
    setFilters(INITIAL_FILTERS);
  };

  const loadDemoData = () => {
    setIsLoading(true);
    const demoData: SalesData[] = [];
    const countries = ['España', 'México', 'Colombia', 'Argentina', 'Chile'];
    const channels = ['Online', 'Retail', 'Distribuidor', 'Directo'];
    const products = ['Laptop Pro', 'Monitor 4K', 'Teclado Mecánico', 'Ratón Gaming', 'Cascos Inalámbricos'];
    const salespeople = ['Ana García', 'Carlos Ruiz', 'Elena Sanz', 'David León'];
    const payments = ['Tarjeta', 'Transferencia', 'PayPal', 'Efectivo'];
    const clients = ['TechCorp', 'Global Systems', 'Innovatech', 'SoftSolutions', 'DataFlow'];

    for (let i = 0; i < 100; i++) {
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));
      
      demoData.push({
        Cliente: clients[Math.floor(Math.random() * clients.length)],
        País: countries[Math.floor(Math.random() * countries.length)],
        Canal: channels[Math.floor(Math.random() * channels.length)],
        'Formato de pago': payments[Math.floor(Math.random() * payments.length)],
        Producto: products[Math.floor(Math.random() * products.length)],
        Vendedor: salespeople[Math.floor(Math.random() * salespeople.length)],
        Fecha: date,
        Ventas: Math.floor(Math.random() * 5000000) + 500000,
        Cantidad: Math.floor(Math.random() * 10) + 1,
      });
    }

    setTimeout(() => {
      setData(demoData);
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {!data ? (
          <motion.div 
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen text-center p-8"
          >
            <div className="glass-card p-12 max-w-2xl w-full">
              <div className="mb-8">
                <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center shadow-xl shadow-brand-200 mx-auto mb-6">
                  <BarChart3 className="text-white w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Análisis de Ventas</h2>
                <p className="text-slate-500 max-w-lg mx-auto mb-6">
                  Sube tu archivo de ventas para generar un análisis detallado con un diseño profesional y moderno.
                </p>
                <button 
                  onClick={loadDemoData}
                  className="text-brand-600 font-bold hover:underline text-sm uppercase tracking-widest"
                >
                  ¿No tienes un archivo? Cargar datos de demostración
                </button>
              </div>
              <FileUpload onDataLoaded={handleDataLoaded} isLoading={isLoading} />
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full"
          >
            <Dashboard 
              data={data} 
              filters={filters} 
              onFilterChange={setFilters} 
            />
            
            {/* Floating Reset Button for convenience since we removed the old header */}
            <button 
              onClick={resetData}
              className="fixed bottom-8 right-8 p-4 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md shadow-2xl transition-all border border-white/10 group"
              title="Cambiar Archivo"
            >
              <LogOut className="w-6 h-6 group-hover:scale-110 transition-transform" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
