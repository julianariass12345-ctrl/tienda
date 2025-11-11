import React, { useState, useEffect } from 'react';
import { getUsers, addUser, updateUser, deleteUser } from '../services/api';
import { User, Role } from '../types';
import { PlusCircleIcon, EditIcon, Trash2Icon } from '../components/icons/Icons';

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [newUser, setNewUser] = useState<Omit<User, 'id'>>({
        nombre: '',
        usuario: '',
        password: '',
        rol: Role.GESTOR,
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        const data = await getUsers();
        setUsers(data);
    };

    const handleOpenModal = (user: User | null = null) => {
        setEditingUser(user);
        if (user) {
            setNewUser({
                nombre: user.nombre,
                usuario: user.usuario,
                rol: user.rol,
                password: '',
            });
        } else {
            setNewUser({ nombre: '', usuario: '', password: '', rol: Role.GESTOR });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewUser(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                const userData: User = { ...editingUser, ...newUser };
                if (!newUser.password) {
                    delete userData.password;
                }
                await updateUser(userData);
            } else {
                await addUser(newUser);
            }
            fetchUsers();
            handleCloseModal();
        } catch (error) {
            console.error("No se pudo guardar el usuario:", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
            try {
                await deleteUser(id);
                fetchUsers();
            } catch (error) {
                console.error("No se pudo eliminar el usuario:", error);
            }
        }
    };
    
    const inputClasses = "w-full px-3 py-2 text-gray-900 bg-gray-100/80 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700/80 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500";


    return (
        <div>
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Usuarios</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700"
                >
                    <PlusCircleIcon className="w-5 h-5 mr-2" />
                    Añadir Usuario
                </button>
            </div>
            <div className="mt-6 overflow-x-auto rounded-lg card-bg">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50/80 dark:bg-gray-700/80">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre</th>
                            <th scope="col" className="px-6 py-3">Usuario</th>
                            <th scope="col" className="px-6 py-3">Rol</th>
                            <th scope="col" className="px-6 py-3">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b bg-transparent dark:border-gray-700">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{user.nombre}</td>
                                <td className="px-6 py-4">{user.usuario}</td>
                                <td className="px-6 py-4">{user.rol}</td>
                                <td className="px-6 py-4">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleOpenModal(user)} className="text-blue-500"><EditIcon className="w-5 h-5" /></button>
                                        <button onClick={() => handleDelete(user.id)} className="text-red-500"><Trash2Icon className="w-5 h-5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                    <div className="w-full max-w-lg p-6 rounded-lg shadow-xl card-bg">
                        <h2 className="text-2xl font-bold">{editingUser ? 'Editar Usuario' : 'Añadir Usuario'}</h2>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <input name="nombre" value={newUser.nombre} onChange={handleChange} placeholder="Nombre Completo" required className={inputClasses} />
                            <input name="usuario" value={newUser.usuario} onChange={handleChange} placeholder="Nombre de usuario" required className={inputClasses} />
                            <input name="password" type="password" value={newUser.password || ''} onChange={handleChange} placeholder={editingUser ? "Nueva Contraseña (opcional)" : "Contraseña"} required={!editingUser} className={inputClasses} />
                            <select name="rol" value={newUser.rol} onChange={handleChange} className={inputClasses}>
                                <option value={Role.GESTOR}>Gestor</option>
                                <option value={Role.ADMINISTRADOR}>Administrador</option>
                            </select>
                            <div className="flex justify-end space-x-4">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md dark:text-gray-200 dark:bg-gray-600">Cancelar</button>
                                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersPage;