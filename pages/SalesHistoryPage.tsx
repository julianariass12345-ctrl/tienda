import React, { useState, useEffect } from 'react';
import { getSales } from '../services/api';
import { Sale } from '../types';
import { DownloadIcon } from '../components/icons/Icons';
import { exportToCsv } from '../utils/csv';

interface SalesHistoryPageProps {
    userFilter?: string;
}

const SalesHistoryPage: React.FC<SalesHistoryPageProps> = ({ userFilter }) => {
    const [sales, setSales] = useState<Sale[]>([]);

    useEffect(() => {
        const fetchSales = async () => {
            let data = await getSales();
            if (userFilter) {
                data = data.filter(sale => sale.gestor === userFilter);
            }
            data.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
            setSales(data);
        };

        fetchSales();
    }, [userFilter]);

    const handleExport = () => {
        const headers = ['ID Venta', 'Producto', 'Cantidad', 'Total ($)', 'Vendido por', 'Fecha y Hora'];
        
        const data = sales.map(sale => {
            const date = new Date(sale.fecha);
            // Consistent, machine-readable date format
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

            return [
                sale.id,
                sale.productName || 'N/A',
                sale.cantidad,
                sale.total.toFixed(2),
                sale.gestor,
                formattedDate
            ];
        });

        exportToCsv({
            filename: 'historial_de_ventas.csv',
            headers,
            data
        });
    };

    return (
        <div>
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Historial de Ventas</h1>
                <button
                    onClick={handleExport}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white rounded-md bg-primary-600 hover:bg-primary-700"
                >
                    <DownloadIcon className="w-5 h-5 mr-2" />
                    Exportar
                </button>
            </div>
            <div className="mt-6 overflow-x-auto rounded-lg card-bg">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50/80 dark:bg-gray-700/80">
                        <tr>
                            <th scope="col" className="px-6 py-3">Producto</th>
                            <th scope="col" className="px-6 py-3">Cantidad</th>
                            <th scope="col" className="px-6 py-3">Total</th>
                            <th scope="col" className="px-6 py-3">Gestor</th>
                            <th scope="col" className="px-6 py-3">Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.map(sale => (
                            <tr key={sale.id} className="border-b bg-transparent dark:border-gray-700">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{sale.productName}</td>
                                <td className="px-6 py-4">{sale.cantidad}</td>
                                <td className="px-6 py-4">${sale.total.toFixed(2)}</td>
                                <td className="px-6 py-4">{sale.gestor}</td>
                                <td className="px-6 py-4">{new Date(sale.fecha).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SalesHistoryPage;