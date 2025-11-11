import React from 'react';
import { CheckCircleIcon, XIcon } from './icons/Icons';

interface ToastProps {
    message: string;
    type: 'success' | 'error';
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
    const baseClasses = "fixed bottom-5 right-5 z-50 flex items-center p-4 pr-12 text-sm rounded-lg shadow-lg max-w-md animate-fade-in-up";

    const typeClasses = {
        success: "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200",
        error: "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200"
    };

    const icons = {
        success: <CheckCircleIcon className="w-5 h-5" />,
        error: <XIcon className="w-5 h-5" /> // Example for future use
    };

    return (
        <div className={`${baseClasses} ${typeClasses[type]}`} role="alert">
            <span className="mr-3">
                {icons[type]}
            </span>
            <div>
                <span className="font-medium">{message}</span>
            </div>
            <button
                onClick={onClose}
                className="absolute top-1.5 right-1.5 p-1.5 rounded-lg focus:ring-2 focus:ring-opacity-50"
                aria-label="Cerrar"
            >
                {type === 'success' && <XIcon className="w-5 h-5 text-green-800 dark:text-green-200" />}
                {type === 'error' && <XIcon className="w-5 h-5 text-red-800 dark:text-red-200" />}
            </button>
        </div>
    );
};

export default Toast;
