import React, { useCallback, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { SalesData } from '../types';
import { cn } from '../lib/utils';

interface FileUploadProps {
  onDataLoaded: (data: SalesData[]) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result;
      const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet) as any[];

      if (json.length === 0) {
        onDataLoaded([]);
        return;
      }

      // Helper to find column value with flexible matching
      const getVal = (row: any, keys: string[]) => {
        const rowKeys = Object.keys(row);
        
        // Normalize search keys
        const normalizedSearchKeys = keys.map(k => 
          k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim()
        );

        for (const rowKey of rowKeys) {
          const normalizedRowKey = rowKey.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
          if (normalizedSearchKeys.includes(normalizedRowKey)) {
            return row[rowKey];
          }
        }
        return undefined;
      };

      const processedData: SalesData[] = json.map((row) => {
        const parseDate = (val: any) => {
          if (val instanceof Date) return val;
          if (!val) return new Date();
          const d = new Date(val);
          return isNaN(d.getTime()) ? new Date() : d;
        };

        const parseNumber = (val: any) => {
          if (typeof val === 'number') return val;
          if (typeof val === 'string') {
            // Handle European formats (1.234,56)
            const clean = val.replace(/[^\d,.-]/g, '').replace(',', '.');
            return parseFloat(clean) || 0;
          }
          return 0;
        };

        return {
          Cliente: String(getVal(row, ['Cliente', 'Customer']) || ''),
          País: String(getVal(row, ['País', 'Pais', 'Country']) || ''),
          Canal: String(getVal(row, ['Canal', 'Channel']) || ''),
          'Formato de pago': String(getVal(row, ['Formato de pago', 'Forma de pago', 'Pago', 'Payment']) || ''),
          Producto: String(getVal(row, ['Producto', 'Product']) || ''),
          Vendedor: String(getVal(row, ['Vendedor', 'Salesperson', 'Seller']) || ''),
          Fecha: parseDate(getVal(row, ['Fecha', 'Date'])),
          Ventas: parseNumber(getVal(row, ['Ventas', 'Sales', 'Total'])),
          Cantidad: parseNumber(getVal(row, ['Cantidad', 'Quantity', 'Qty'])),
        };
      });

      onDataLoaded(processedData);
    };
    reader.readAsBinaryString(file);
  }, [onDataLoaded]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div 
      className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-12 border-2 border-dashed border-slate-300 rounded-2xl bg-white hover:border-brand-500 hover:bg-brand-50 transition-all cursor-pointer group"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".xlsx, .xls, .csv, .xlsm" 
        onChange={handleFileChange}
      />
      
      <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {isLoading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        ) : (
          <Upload className="w-8 h-8 text-brand-600" />
        )}
      </div>
      
      <h3 className="text-xl font-semibold text-slate-800 mb-2">Cargar archivo de ventas</h3>
      <p className="text-slate-500 text-center mb-6">
        Arrastra y suelta tu archivo Excel (.xlsx, .xlsm) o CSV aquí,<br />
        o haz clic para seleccionar uno desde tu ordenador.
      </p>
      
      <div className="flex items-center gap-4 text-sm text-slate-400">
        <div className="flex items-center gap-1">
          <FileSpreadsheet className="w-4 h-4" />
          <span>Excel / CSV</span>
        </div>
        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
        <div className="flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          <span>Columnas requeridas: Cliente, País, Canal...</span>
        </div>
      </div>
    </div>
  );
};
