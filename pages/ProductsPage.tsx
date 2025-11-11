import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../services/api';
import { Product } from '../types';
import { PlusCircleIcon, EditIcon, Trash2Icon, PackageIcon } from '../components/icons/Icons';
import { resizeAndCompressImage } from '../utils/image';

interface ProductsPageProps {
    readOnly: boolean;
}

const ProductsPage: React.FC<ProductsPageProps> = ({ readOnly }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isImageProcessing, setIsImageProcessing] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        imagen: '',
    });

    const fetchProducts = useCallback(async () => {
        const data = await getProducts();
        setProducts(data);
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        if (selectedProduct && isEditing) {
            setFormData({
                nombre: selectedProduct.nombre,
                descripcion: selectedProduct.descripcion,
                precio: selectedProduct.precio,
                stock: selectedProduct.stock,
                imagen: selectedProduct.imagen,
            });
        } else if (!selectedProduct && isEditing) {
            setFormData({ nombre: '', descripcion: '', precio: 0, stock: 0, imagen: '' });
        }
    }, [selectedProduct, isEditing]);

    const handleSelectProduct = (product: Product) => {
        setSelectedProduct(product);
        setIsEditing(false);
    };

    const handleAddNew = () => {
        setSelectedProduct(null);
        setIsEditing(true);
    };

    const handleEdit = () => {
        if (readOnly || !selectedProduct) return;
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        if (!selectedProduct) {
            setSelectedProduct(null);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'precio' || name === 'stock' ? parseFloat(value) || 0 : value }));
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsImageProcessing(true);
            try {
                const optimizedImage = await resizeAndCompressImage(file, {
                    maxWidth: 400,
                    maxHeight: 400,
                    mimeType: 'image/jpeg',
                    quality: 0.8,
                });
                setFormData(prev => ({ ...prev, imagen: optimizedImage }));
            } catch (error) {
                console.error("Error al procesar la imagen:", error);
                alert("Hubo un error al procesar la imagen. Por favor, intenta con otra.");
            } finally {
                setIsImageProcessing(false);
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (readOnly) return;

        try {
            let savedProduct;
            if (selectedProduct) {
                savedProduct = await updateProduct({ ...selectedProduct, ...formData });
            } else {
                savedProduct = await addProduct(formData);
            }
            await fetchProducts();
            setSelectedProduct(savedProduct);
            setIsEditing(false);
        } catch (error) {
            console.error("No se pudo guardar el producto:", error);
        }
    };

    const handleDelete = async () => {
        if (readOnly || !selectedProduct) return;
        if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
            try {
                await deleteProduct(selectedProduct.id);
                await fetchProducts();
                setSelectedProduct(null);
                setIsEditing(false);
            } catch (error) {
                console.error("No se pudo eliminar el producto:", error);
            }
        }
    };

    const inputClasses = "w-full px-3 py-2 text-gray-900 bg-gray-50/80 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700/80 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500";
    
    return (
        <div className="flex flex-col h-[calc(100vh-6rem)] md:flex-row gap-6">
            <div className="flex flex-col w-full md:w-1/3 xl:w-1/4">
                <div className="flex items-center justify-between p-4 mb-4 bg-white/80 border-b border-gray-200 rounded-t-lg dark:bg-gray-800/80 dark:border-gray-700">
                    <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">Productos</h1>
                    {!readOnly && (
                        <button
                            onClick={handleAddNew}
                            className="flex items-center justify-center w-10 h-10 text-sm font-medium text-white rounded-full bg-primary-600 hover:bg-primary-700"
                            title="Añadir Nuevo Producto"
                        >
                            <PlusCircleIcon className="w-6 h-6" />
                        </button>
                    )}
                </div>
                <div className="flex-grow p-2 overflow-y-auto rounded-b-lg card-bg">
                    <ul className="space-y-2">
                        {products.map(product => (
                            <li key={product.id}>
                                <button
                                    onClick={() => handleSelectProduct(product)}
                                    className={`w-full flex items-center p-3 text-left rounded-lg transition-colors ${selectedProduct?.id === product.id ? 'bg-primary-100 dark:bg-primary-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    <img src={product.imagen} alt={product.nombre} className="object-cover w-12 h-12 mr-4 rounded-md" />
                                    <div className="flex-grow">
                                        <p className="font-semibold text-gray-900 dark:text-white">{product.nombre}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Existencias: {product.stock}</p>
                                    </div>
                                    <p className="font-bold text-primary-600 dark:text-primary-400">${product.precio.toFixed(2)}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="flex-grow p-6 rounded-lg card-bg">
                {!selectedProduct && !isEditing ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400">
                        <PackageIcon className="w-16 h-16 mb-4" />
                        <h2 className="text-xl font-semibold">Bienvenido a la gestión de productos</h2>
                        <p>Selecciona un producto de la lista para ver sus detalles o añade uno nuevo.</p>
                    </div>
                ) : isEditing ? (
                     <form onSubmit={handleSubmit} className="h-full overflow-y-auto">
                        <h2 className="text-2xl font-bold">{selectedProduct ? 'Editar Producto' : 'Añadir Producto'}</h2>
                        <div className="mt-6 space-y-4">
                            <div>
                                <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">Imagen</label>
                                <div className="flex items-center gap-4 mt-2">
                                    {isImageProcessing ? (
                                        <div className="flex items-center justify-center border border-gray-300 rounded-lg w-48 h-48 bg-gray-50/80 dark:bg-gray-700/80 dark:border-gray-600">
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Procesando...</p>
                                        </div>
                                    ) : formData.imagen ? (
                                        <img src={formData.imagen} alt="Previsualización" className="object-cover border border-gray-300 rounded-lg w-48 h-48 dark:border-gray-600" />
                                    ) : null}
                                    <label htmlFor="image-upload" className="px-4 py-2 text-sm font-medium text-center rounded-md cursor-pointer text-primary-700 bg-primary-100 hover:bg-primary-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600">
                                        {formData.imagen ? 'Cambiar Imagen' : 'Subir Imagen'}
                                        <input id="image-upload" type="file" name="imagen" accept="image/*" onChange={handleImageChange} className="hidden" />
                                    </label>
                                </div>
                            </div>
                            <div>
                               <label htmlFor="nombre" className="block mb-1 text-sm font-medium">Nombre</label>
                               <input id="nombre" name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre del producto" required className={inputClasses} />
                            </div>
                             <div>
                               <label htmlFor="descripcion" className="block mb-1 text-sm font-medium">Descripción</label>
                               <textarea id="descripcion" name="descripcion" value={formData.descripcion} onChange={handleChange} placeholder="Descripción detallada" required className={`${inputClasses} h-24`} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="precio" className="block mb-1 text-sm font-medium">Precio</label>
                                    <input id="precio" name="precio" type="number" step="0.01" value={formData.precio} onChange={handleChange} placeholder="0.00" required className={inputClasses} />
                                </div>
                                <div>
                                    <label htmlFor="stock" className="block mb-1 text-sm font-medium">Existencias</label>
                                    <input id="stock" name="stock" type="number" value={formData.stock} onChange={handleChange} placeholder="0" required className={inputClasses} />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-6 mt-auto space-x-4">
                            <button type="button" onClick={handleCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md dark:text-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Cancelar</button>
                            <button type="submit" className="px-4 py-2 text-sm font-medium text-white rounded-md bg-primary-600 hover:bg-primary-700" disabled={isImageProcessing}>
                               {isImageProcessing ? 'Procesando...' : 'Guardar Cambios'}
                            </button>
                        </div>
                    </form>
                ) : selectedProduct && (
                     <div className="h-full overflow-y-auto">
                        <div className="flex flex-col items-center md:flex-row md:items-start">
                            <img src={selectedProduct.imagen} alt={selectedProduct.nombre} className="object-cover w-48 h-48 mb-6 rounded-lg md:mr-8 md:mb-0" />
                            <div className="flex-grow text-center md:text-left">
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{selectedProduct.nombre}</h2>
                                <p className="mt-4 text-gray-600 dark:text-gray-300">{selectedProduct.descripcion}</p>
                                <div className="flex flex-col items-center gap-4 mt-6 md:flex-row md:gap-8">
                                    <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">${selectedProduct.precio.toFixed(2)}</span>
                                    <span className="px-3 py-1 text-sm font-medium text-gray-800 bg-gray-200 rounded-full dark:text-gray-200 dark:bg-gray-700">Existencias: {selectedProduct.stock}</span>
                                </div>
                            </div>
                        </div>
                        {!readOnly && (
                            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700/60 space-x-4">
                                <button onClick={handleDelete} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
                                    <Trash2Icon className="w-5 h-5 mr-2" />
                                    Eliminar
                                </button>
                                <button onClick={handleEdit} className="flex items-center px-4 py-2 text-sm font-medium text-white rounded-md bg-primary-600 hover:bg-primary-700">
                                    <EditIcon className="w-5 h-5 mr-2" />
                                    Editar
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductsPage;