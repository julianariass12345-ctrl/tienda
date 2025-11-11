import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const user = await login(username, password);
            if (!user) {
                setError('Usuario o contraseña inválidos.');
            }
        } catch (err) {
            setError('Ocurrió un error durante el inicio de sesión.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="w-full max-w-md p-8 space-y-6 rounded-lg card-bg">
                <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white">
                    Iniciar Sesión
                </h1>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label
                            htmlFor="username"
                            className="text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Usuario
                        </label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-100/80 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700/80 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="password"
                            className="text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Contraseña
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-100/80 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700/80 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <div>
                        <button
                            type="submit"
                            className="w-full px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                            Acceder
                        </button>
                    </div>
                </form>
                 <div className="text-sm text-center text-gray-500 dark:text-gray-400">
                    <p>Admin: admin / password123</p>
                    <p>Gestor: gestor / password123</p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;