import React, { useState, useEffect, useMemo } from 'react';
import { getProducts, addSale } from '../services/api';
import { Product, CartItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCartIcon, SearchIcon, TrashIcon, PlusIcon, MinusIcon } from '../components/icons/Icons';
import Toast from '../components/Toast';

const SalesPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const { user } = useAuth();

    useEffect(() => {
        const fetchProducts = async () => {
            const data = await getProducts();
            setProducts(data);
        };
        fetchProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(product =>
            product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) && product.stock > 0
        );
    }, [products, searchTerm]);

    const addToCart = (product: Product) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(item => item.productId === product.id);
            if (existingItem) {
                if (existingItem.quantity < product.stock) {
                    return currentCart.map(item =>
                        item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    );
                }
                return currentCart;
            }
            return [...currentCart, { productId: product.id, name: product.nombre, price: product.precio, quantity: 1, stock: product.stock }];
        });
    };

    const updateQuantity = (productId: number, newQuantity: number) => {
        setCart(currentCart => {
            const itemToUpdate = currentCart.find(item => item.productId === productId);
            if (!itemToUpdate) return currentCart;

            if (newQuantity > 0 && newQuantity <= itemToUpdate.stock) {
                return currentCart.map(item =>
                    item.productId === productId ? { ...item, quantity: newQuantity } : item
                );
            } else if (newQuantity === 0) {
                return currentCart.filter(item => item.productId !== productId);
            }
            return currentCart;
        });
    };

    const removeFromCart = (productId: number) => {
        setCart(currentCart => currentCart.filter(item => item.productId !== productId));
    };

    const cartTotal = useMemo(() => {
        return cart.reduce((total, item) => total + item.price * item.quantity, 0);
    }, [cart]);
    
    const cartItemCount = useMemo(() => {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }, [cart]);


    const handleCompleteSale = async () => {
        if (!user || cart.length === 0) return;

        try {
            // In a real app, this would be a single transaction on the backend.
            // Here we simulate it with multiple calls.
            for (const item of cart) {
                await addSale({
                    producto_id: item.productId,
                    productName: item.name,
                    cantidad: item.quantity,
                    total: item.price * item.quantity,
                    gestor: user.usuario,
                });
            }
            setCart([]);
            // Refetch products to update stock display
            const updatedProducts = await getProducts();
            setProducts(updatedProducts);
            setToast({ message: 'Venta completada con éxito!', type: 'success' });
            setTimeout(() => setToast(null), 3000);
        } catch (error) {
            console.error("Error al completar la venta:", error);
            setToast({ message: 'Error al procesar la venta.', type: 'error' });
            setTimeout(() => setToast(null), 3000);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-6rem)] gap-6 lg:flex-row">
             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            {/* Products Panel */}
            <div className="flex flex-col w-full lg:w-2/3">
                <div className="p-4 mb-4 bg-white/80 border-b border-gray-200/80 rounded-t-lg dark:bg-gray-800/80 dark:border-gray-700/60">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <SearchIcon className="w-5 h-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            placeholder="Buscar productos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full py-2 pl-10 pr-4 text-gray-900 bg-gray-100/80 border border-transparent rounded-md dark:bg-gray-700/80 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>
                <div className="flex-grow p-4 overflow-y-auto rounded-b-lg card-bg">
                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                            {filteredProducts.map(product => (
                                <div key={product.id} className="flex flex-col overflow-hidden transition-shadow duration-300 border border-gray-200/80 rounded-lg shadow-sm dark:border-gray-700/60 hover:shadow-lg bg-white/50 dark:bg-gray-800/50">
                                    <img src={product.imagen} alt={product.nombre} className="object-cover w-full h-40" />
                                    <div className="flex flex-col flex-grow p-4">
                                        <h3 className="flex-grow font-semibold text-gray-900 dark:text-white">{product.nombre}</h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Stock: {product.stock}</p>
                                        <p className="mt-2 text-lg font-bold text-primary-600 dark:text-primary-400">${product.precio.toFixed(2)}</p>
                                    </div>
                                    <button
                                        onClick={() => addToCart(product)}
                                        className="flex items-center justify-center w-full p-3 text-sm font-medium text-white transition-colors bg-primary-600 hover:bg-primary-700"
                                    >
                                        <ShoppingCartIcon className="w-5 h-5 mr-2" />
                                        Añadir al Carrito
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500 dark:text-gray-400">No se encontraron productos.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Cart Panel */}
            <div className="flex flex-col w-full lg:w-1/3 rounded-lg card-bg">
                <h2 className="p-4 text-xl font-bold text-gray-800 border-b border-gray-200/80 dark:text-gray-200 dark:border-gray-700/60">Carrito de Compras</h2>
                <div className="flex-grow p-4 overflow-y-auto">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                            <ShoppingCartIcon className="w-16 h-16 mb-4" />
                            <p>Tu carrito está vacío.</p>
                            <p className="text-sm">Añade productos de la lista.</p>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {cart.map(item => (
                                <li key={item.productId} className="flex items-center">
                                    <div className="flex-grow">
                                        <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">${item.price.toFixed(2)}</p>
                                    </div>
                                    <div className="flex items-center">
                                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"><MinusIcon className="w-4 h-4" /></button>
                                        <span className="w-10 text-center">{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"><PlusIcon className="w-4 h-4" /></button>
                                    </div>
                                    <p className="w-20 ml-2 font-semibold text-right">${(item.price * item.quantity).toFixed(2)}</p>
                                    <button onClick={() => removeFromCart(item.productId)} className="ml-4 text-red-500 hover:text-red-700"><TrashIcon className="w-5 h-5" /></button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                {cart.length > 0 && (
                    <div className="p-4 mt-auto border-t border-gray-200/80 dark:border-gray-700/60">
                        <div className="flex justify-between mb-2 text-lg font-semibold">
                            <span>Total ({cartItemCount} items):</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                        <button
                            onClick={handleCompleteSale}
                            className="w-full px-4 py-3 text-sm font-medium text-white rounded-md bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                            Completar Venta
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesPage;