import React, { useEffect, useState, useMemo } from 'react';
import { getProducts, getSales } from '../services/api';
import { PackageIcon, ShoppingCartIcon, TrendingUpIcon, TrendingDownIcon, DollarSignIcon } from '../components/icons/Icons';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { Product, Sale } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface PeriodStats {
    revenue: number;
    salesCount: number;
    itemsSoldCount: number;
}

interface KpiCardProps {
    title: string;
    value: string;
    change: number | null;
    icon: React.ElementType;
    color: string;
}

interface ProductPerformance {
    id: number;
    nombre: string;
    imagen: string;
    revenue: number;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, change, icon: Icon, color }) => {
    const isPositive = change !== null && change >= 0;
    return (
        <div className="p-6 rounded-lg card-bg">
            <div className="flex items-start justify-between">
                <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
                </div>
                <div className={`flex items-center justify-center w-12 h-12 text-white rounded-full ${color}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
            {change !== null && (
                 <div className={`mt-2 flex items-center text-sm ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {isPositive ? <TrendingUpIcon className="w-4 h-4 mr-1"/> : <TrendingDownIcon className="w-4 h-4 mr-1"/>}
                    <span className="font-semibold">{change.toFixed(2)}%</span>
                    <span className="ml-1 text-gray-500 dark:text-gray-400">vs semana anterior</span>
                </div>
            )}
        </div>
    );
};

const ProductPerformanceList: React.FC<{ title: string; products: ProductPerformance[] }> = ({ title, products }) => (
    <div className="p-4 rounded-lg sm:p-6 card-bg">
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
        {products.length > 0 ? (
            <ul className="space-y-4">
                {products.map((product) => (
                    <li key={product.id} className="flex items-center">
                        <img src={product.imagen} alt={product.nombre} className="flex-shrink-0 object-cover w-12 h-12 mr-4 rounded-md" />
                        <div className="flex-grow">
                            <p className="font-semibold text-gray-800 dark:text-gray-200">{product.nombre}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Ingresos: ${product.revenue.toFixed(2)}</p>
                        </div>
                    </li>
                ))}
            </ul>
        ) : (
             <div className="flex items-center justify-center w-full h-40">
                <p className="text-gray-500 dark:text-gray-400">No hay datos suficientes.</p>
            </div>
        )}
    </div>
);


const DashboardPage: React.FC = () => {
    const [salesData, setSalesData] = useState<Sale[]>([]);
    const [productsData, setProductsData] = useState<Product[]>([]);
    const { theme } = useTheme();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [products, sales] = await Promise.all([getProducts(), getSales()]);
                setSalesData(sales);
                setProductsData(products);
            } catch (error) {
                console.error("No se pudieron cargar los datos del panel:", error);
            }
        };

        fetchData();
    }, []);

    const { kpiStats, chartData, topProducts, bottomProducts } = useMemo(() => {
        const now = new Date();
        const oneDay = 24 * 60 * 60 * 1000;
        const endOfCurrentWeek = now;
        const startOfCurrentWeek = new Date(now.getTime() - 7 * oneDay);
        const endOfPreviousWeek = startOfCurrentWeek;
        const startOfPreviousWeek = new Date(now.getTime() - 14 * oneDay);
        const startOf30Days = new Date(now.getTime() - 30 * oneDay);

        const calculatePeriodStats = (sales: Sale[], startDate: Date, endDate: Date): PeriodStats => {
            const filteredSales = sales.filter(sale => {
                const saleDate = new Date(sale.fecha);
                return saleDate >= startDate && saleDate < endDate;
            });
            return {
                revenue: filteredSales.reduce((sum, s) => sum + s.total, 0),
                salesCount: filteredSales.length,
                itemsSoldCount: filteredSales.reduce((sum, s) => sum + s.cantidad, 0),
            };
        };

        const currentWeekStats = calculatePeriodStats(salesData, startOfCurrentWeek, endOfCurrentWeek);
        const previousWeekStats = calculatePeriodStats(salesData, startOfPreviousWeek, endOfPreviousWeek);

        const calculateChange = (current: number, previous: number): number | null => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return ((current - previous) / previous) * 100;
        };

        const kpiStats = {
            revenue: { value: currentWeekStats.revenue, change: calculateChange(currentWeekStats.revenue, previousWeekStats.revenue) },
            sales: { value: currentWeekStats.salesCount, change: calculateChange(currentWeekStats.salesCount, previousWeekStats.salesCount) },
            itemsSold: { value: currentWeekStats.itemsSoldCount, change: calculateChange(currentWeekStats.itemsSoldCount, previousWeekStats.itemsSoldCount) },
        };
        
        // Chart Data
        const salesByDay = salesData
            .filter(sale => new Date(sale.fecha) > startOfCurrentWeek)
            .reduce((acc, sale) => {
                const date = new Date(sale.fecha).toISOString().split('T')[0];
                if (!acc[date]) acc[date] = 0;
                acc[date] += sale.total;
                return acc;
            }, {} as Record<string, number>);

        const chartData = Object.entries(salesByDay)
            .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime())
            .map(([date, total]) => ({
                name: new Date(date).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }),
                Ingresos: total,
            }));
            
        // Product Performance
        const salesLast30Days = salesData.filter(sale => new Date(sale.fecha) >= startOf30Days);
        const productRevenueMap = salesLast30Days.reduce((acc, sale) => {
            acc[sale.producto_id] = (acc[sale.producto_id] || 0) + sale.total;
            return acc;
        }, {} as Record<number, number>);

        const productsWithRevenue = productsData.map(p => ({
            ...p,
            revenue: productRevenueMap[p.id] || 0,
        }));

        const topProducts = [...productsWithRevenue]
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5)
            .filter(p => p.revenue > 0);
            
        const bottomProducts = productsWithRevenue
            .filter(p => p.stock > 0)
            .sort((a, b) => a.revenue - b.revenue)
            .slice(0, 5);


        return { kpiStats, chartData, topProducts, bottomProducts };
    }, [salesData, productsData]);


    const tickColor = theme === 'dark' ? '#9ca3af' : '#4b5563';
    const strokeColor = theme === 'dark' ? '#374151' : '#e5e7eb';

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Análisis de Rendimiento</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">Resumen del rendimiento de tu tienda.</p>
            
            <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-2 lg:grid-cols-3">
                <KpiCard title="Ingresos (últimos 7 días)" value={`$${kpiStats.revenue.value.toFixed(2)}`} change={kpiStats.revenue.change} icon={DollarSignIcon} color="bg-green-500" />
                <KpiCard title="Ventas (últimos 7 días)" value={kpiStats.sales.value.toString()} change={kpiStats.sales.change} icon={ShoppingCartIcon} color="bg-blue-500" />
                <KpiCard title="Productos Vendidos (últimos 7 días)" value={kpiStats.itemsSold.value.toString()} change={kpiStats.itemsSold.change} icon={PackageIcon} color="bg-yellow-500" />
            </div>
            
            <div className="grid grid-cols-1 gap-6 mt-8 lg:grid-cols-5">
                <div className="lg:col-span-3 p-4 rounded-lg sm:p-6 card-bg">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Ingresos de los últimos 7 días</h2>
                    {chartData.length > 0 ? (
                        <div className="w-full h-80">
                            <ResponsiveContainer>
                                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke={strokeColor} />
                                    <XAxis dataKey="name" stroke={tickColor} fontSize={12} />
                                    <YAxis stroke={tickColor} fontSize={12} tickFormatter={(value) => `$${value}`} />
                                    <Tooltip
                                        cursor={{ fill: theme === 'dark' ? 'rgba(156, 163, 175, 0.1)' : 'rgba(209, 213, 219, 0.4)' }}
                                        contentStyle={{
                                            backgroundColor: theme === 'dark' ? 'rgba(31, 41, 55, 0.8)' : 'rgba(255, 255, 255, 0.8)',
                                            backdropFilter: 'blur(4px)',
                                            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                                            borderRadius: '0.5rem',
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="Ingresos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center w-full h-80">
                            <p className="text-gray-500 dark:text-gray-400">No hay datos de ventas recientes.</p>
                        </div>
                    )}
                </div>
                <div className="flex flex-col col-span-1 gap-6 lg:col-span-2">
                    <ProductPerformanceList title="Top 5 Productos Más Vendidos (30 días)" products={topProducts} />
                    <ProductPerformanceList title="Top 5 Productos Menos Vendidos (30 días)" products={bottomProducts} />
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;