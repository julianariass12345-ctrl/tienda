
export enum Role {
    ADMINISTRADOR = 'administrador',
    GESTOR = 'gestor',
}

export interface User {
    id: number;
    nombre: string;
    usuario: string;
    password?: string; // Should not be sent to frontend
    rol: Role;
}

export interface Product {
    id: number;
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    imagen: string;
    fecha_registro: string;
}

export interface Sale {
    id: number;
    producto_id: number;
    productName?: string;
    cantidad: number;
    total: number;
    fecha: string;
    gestor: string;
}

export interface Trace {
    id: number;
    usuario: string;
    accion: string;
    fecha: string;
}

export interface CartItem {
    productId: number;
    name: string;
    price: number;
    quantity: number;
    stock: number;
}
