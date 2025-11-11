import React from 'react';
import { useNavigation } from '../contexts/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';
import { HomeIcon, PackageIcon, ShoppingCartIcon, UsersIcon, FileTextIcon, HistoryIcon, XIcon, ChevronsLeftIcon, ChevronsRightIcon } from './icons/Icons';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    isCollapsed: boolean;
    setIsCollapsed: (isCollapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, isCollapsed, setIsCollapsed }) => {
    const { user } = useAuth();
    const { page, navigate } = useNavigation();

    const handleNavigation = (newPage: 'dashboard' | 'products' | 'sales' | 'users' | 'traces' | 'sales-history') => {
        navigate(newPage);
        setIsOpen(false);
    };

    const navItems = [
        { name: 'Panel', icon: HomeIcon, page: 'dashboard', roles: [Role.ADMINISTRADOR, Role.GESTOR] },
        { name: 'Productos', icon: PackageIcon, page: 'products', roles: [Role.ADMINISTRADOR, Role.GESTOR] },
        user?.rol === Role.ADMINISTRADOR && { name: 'Ventas', icon: HistoryIcon, page: 'sales', roles: [Role.ADMINISTRADOR] },
        user?.rol === Role.GESTOR && { name: 'Nueva Venta', icon: ShoppingCartIcon, page: 'sales', roles: [Role.GESTOR] },
        user?.rol === Role.GESTOR && { name: 'Historial de Ventas', icon: HistoryIcon, page: 'sales-history', roles: [Role.GESTOR] },
        { name: 'Usuarios', icon: UsersIcon, page: 'users', roles: [Role.ADMINISTRADOR] },
        { name: 'Trazas', icon: FileTextIcon, page: 'traces', roles: [Role.ADMINISTRADOR, Role.GESTOR] },
    ].filter(Boolean);


    const NavLink: React.FC<{ item: any }> = ({ item }) => (
        <div className="relative group">
            <button
                onClick={() => handleNavigation(item.page)}
                className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-colors duration-200 ${
                    isCollapsed ? 'justify-center' : ''
                } ${
                    page === item.page
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
                <item.icon className={`w-5 h-5 ${!isCollapsed ? 'mr-3' : ''}`} />
                <span className={`${isCollapsed ? 'hidden' : 'block'}`}>{item.name}</span>
            </button>
            {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 text-sm font-medium text-white bg-gray-900/80 rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-200 whitespace-nowrap dark:bg-gray-700/80 backdrop-blur-sm">
                    {item.name}
                </div>
            )}
        </div>
    );

    return (
        <>
            <div
                className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={() => setIsOpen(false)}
            ></div>

            <aside
                className={`fixed inset-y-0 left-0 z-30 flex flex-col transition-all duration-300 ease-in-out lg:translate-x-0 card-bg ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                } ${
                    isCollapsed ? 'w-20' : 'w-64'
                }`}
            >
                <div className={`flex items-center h-16 px-4 border-b border-gray-200/80 dark:border-gray-700/60 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
                    <a href="#" className={`text-2xl font-bold text-primary-600 dark:text-primary-400 ${isCollapsed ? 'hidden' : 'block'}`}>
                        AdminPOS
                    </a>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden">
                        <XIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>
                
                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        item && user && item.roles.includes(user.rol) && <NavLink key={item.name} item={item} />
                    ))}
                </nav>

                <div className="hidden p-4 mt-auto border-t border-gray-200/80 dark:border-gray-700/60 lg:block">
                     <button 
                        onClick={() => setIsCollapsed(!isCollapsed)} 
                        className="w-full flex items-center justify-center p-2 text-sm font-medium text-gray-600 rounded-md dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        title={isCollapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
                    >
                       {isCollapsed ? <ChevronsRightIcon className="w-5 h-5"/> : <ChevronsLeftIcon className="w-5 h-5"/>}
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;