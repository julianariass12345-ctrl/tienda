import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { SunIcon, MoonIcon, LogOutIcon, UserIcon, MenuIcon } from './icons/Icons';

interface NavbarProps {
    toggleSidebar: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="relative z-10 flex-shrink-0 flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 card-bg">
            <div className="flex items-center">
                <button
                    onClick={toggleSidebar}
                    className="p-2 text-gray-500 rounded-md dark:text-gray-400 lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                >
                    <MenuIcon className="w-6 h-6" />
                </button>
                <h1 className="hidden ml-4 text-xl font-semibold text-gray-800 dark:text-gray-200 lg:block">
                    Panel de Control
                </h1>
            </div>
            <div className="flex items-center space-x-4">
                <button
                    onClick={toggleTheme}
                    className="p-2 text-gray-500 rounded-full dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                    {theme === 'light' ? (
                        <MoonIcon className="w-6 h-6" />
                    ) : (
                        <SunIcon className="w-6 h-6" />
                    )}
                </button>
                <div className="flex items-center">
                    <UserIcon className="w-6 h-6 mr-2 text-gray-500 dark:text-gray-400" />
                    <span className="hidden text-sm font-medium text-gray-700 dark:text-gray-300 sm:block">
                        {user?.nombre} ({user?.rol})
                    </span>
                </div>
                <button
                    onClick={logout}
                    aria-label="Cerrar sesión"
                    title="Cerrar sesión"
                    className="p-2 text-gray-500 rounded-full dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                    <LogOutIcon className="w-6 h-6" />
                </button>
            </div>
        </header>
    );
};

export default Navbar;