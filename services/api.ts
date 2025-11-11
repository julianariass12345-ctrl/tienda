import { User, Role, Product, Sale, Trace } from '../types';

// Generic placeholder image (SVG as a base64 data URL)
const PLACEHOLDER_IMAGE = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgc3R5bGU9ImZpbGw6I2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNHB4IiBmaWxsPSIjYWFhIj5TaW4gaW1hZ2VuPC90ZXh0Pjwvc3ZnPg==';

const MOCK_DB_KEY = 'mock_db';

interface MockDB {
    mockUsers: User[];
    mockProducts: Product[];
    mockSales: Sale[];
    mockTraces: Trace[];
    nextUserId: number;
    nextProductId: number;
    nextSaleId: number;
    nextTraceId: number;
}

const getDb = (): MockDB => {
    const dbString = localStorage.getItem(MOCK_DB_KEY);
    if (dbString) {
        return JSON.parse(dbString);
    }
    const initialDb: MockDB = {
        mockUsers: [
            { id: 1, nombre: 'Admin User', usuario: 'admin', password: 'password123', rol: Role.ADMINISTRADOR },
            { id: 2, nombre: 'Manager User', usuario: 'gestor', password: 'password123', rol: Role.GESTOR },
        ],
        mockProducts: [
            { id: 1, nombre: 'Laptop Pro', descripcion: 'High-end laptop for professionals', precio: 1500, stock: 50, imagen: PLACEHOLDER_IMAGE, fecha_registro: new Date().toISOString() },
            { id: 2, nombre: 'Wireless Mouse', descripcion: 'Ergonomic wireless mouse', precio: 50, stock: 200, imagen: PLACEHOLDER_IMAGE, fecha_registro: new Date().toISOString() },
            { id: 3, nombre: 'Mechanical Keyboard', descripcion: 'RGB mechanical keyboard', precio: 120, stock: 100, imagen: PLACEHOLDER_IMAGE, fecha_registro: new Date().toISOString() },
            { id: 4, nombre: '4K Monitor', descripcion: '27-inch 4K UHD monitor', precio: 450, stock: 0, imagen: PLACEHOLDER_IMAGE, fecha_registro: new Date().toISOString() },
        ],
        mockSales: [
            { id: 1, producto_id: 1, productName: 'Laptop Pro', cantidad: 1, total: 1500, fecha: new Date(Date.now() - 86400000).toISOString(), gestor: 'gestor' },
            { id: 2, producto_id: 2, productName: 'Wireless Mouse', cantidad: 5, total: 250, fecha: new Date().toISOString(), gestor: 'gestor' },
        ],
        mockTraces: [],
        nextUserId: 3,
        nextProductId: 5,
        nextSaleId: 3,
        nextTraceId: 1,
    };
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(initialDb));
    return initialDb;
};

const saveDb = (db: MockDB): void => {
    try {
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
    } catch (e) {
        console.error("No se pudo guardar en localStorage. ¿Puede que esté lleno?", e);
    }
};

const getTraceUser = (): string => {
    const userString = localStorage.getItem('user');
    if (userString) {
        try {
            const user: User = JSON.parse(userString);
            return user.usuario;
        } catch (e) {
            return 'Sistema';
        }
    }
    return 'Sistema';
}

const createTrace = (db: MockDB, usuario: string, accion: string): Trace => {
    return {
        id: db.nextTraceId,
        usuario,
        accion,
        fecha: new Date().toISOString(),
    };
};


export const getMockUsers = (): User[] => {
    const db = getDb();
    return db.mockUsers;
};

export const apiLogin = async (username: string, pass: string): Promise<User | null> => {
    const db = getDb();
    const user = db.mockUsers.find(u => u.usuario === username && u.password === pass);
    if (user) {
        const trace = createTrace(db, user.usuario, 'Inició sesión');
        saveDb({
            ...db,
            mockTraces: [...db.mockTraces, trace],
            nextTraceId: db.nextTraceId + 1,
        });
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    return null;
};

export const getUsers = async (): Promise<User[]> => {
    const db = getDb();
    return db.mockUsers.map(u => {
        const { password, ...userWithoutPassword } = u;
        return userWithoutPassword;
    });
};

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
    const db = getDb();
    const newUser = { ...user, id: db.nextUserId, password: user.password || 'password123' };
    const trace = createTrace(db, getTraceUser(), `Creó el usuario: ${user.usuario}`);
    
    saveDb({
        ...db,
        mockUsers: [...db.mockUsers, newUser],
        mockTraces: [...db.mockTraces, trace],
        nextUserId: db.nextUserId + 1,
        nextTraceId: db.nextTraceId + 1,
    });

    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
};

export const updateUser = async (user: User): Promise<User> => {
    const db = getDb();
    const index = db.mockUsers.findIndex(u => u.id === user.id);
    if (index === -1) throw new Error('User not found');

    const originalUser = db.mockUsers[index];
    const updatedUser = { ...originalUser, ...user };
    if (!user.password) {
        updatedUser.password = originalUser.password;
    }

    const nextMockUsers = db.mockUsers.map(u => u.id === user.id ? updatedUser : u);
    const trace = createTrace(db, getTraceUser(), `Actualizó el usuario: ${user.usuario}`);

    saveDb({
        ...db,
        mockUsers: nextMockUsers,
        mockTraces: [...db.mockTraces, trace],
        nextTraceId: db.nextTraceId + 1,
    });

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
};

export const deleteUser = async (userId: number): Promise<void> => {
    const db = getDb();
    const user = db.mockUsers.find(u => u.id === userId);
    if (!user) return;

    const trace = createTrace(db, getTraceUser(), `Eliminó el usuario: ${user.usuario}`);
    saveDb({
        ...db,
        mockUsers: db.mockUsers.filter(u => u.id !== userId),
        mockTraces: [...db.mockTraces, trace],
        nextTraceId: db.nextTraceId + 1,
    });
};

export const getProducts = async (): Promise<Product[]> => {
    const db = getDb();
    return db.mockProducts;
};

export const addProduct = async (product: Omit<Product, 'id' | 'fecha_registro'>): Promise<Product> => {
    const db = getDb();
    const newProduct = { 
        ...product, 
        id: db.nextProductId, 
        fecha_registro: new Date().toISOString(),
        imagen: product.imagen || PLACEHOLDER_IMAGE
    };
    const trace = createTrace(db, getTraceUser(), `Añadió el producto: ${product.nombre}`);

    saveDb({
        ...db,
        mockProducts: [...db.mockProducts, newProduct],
        mockTraces: [...db.mockTraces, trace],
        nextProductId: db.nextProductId + 1,
        nextTraceId: db.nextTraceId + 1,
    });
    
    return newProduct;
};

export const updateProduct = async (product: Product): Promise<Product> => {
    const db = getDb();
    if (!db.mockProducts.some(p => p.id === product.id)) {
        throw new Error('Product not found');
    }
    
    const nextMockProducts = db.mockProducts.map(p => p.id === product.id ? product : p);
    const trace = createTrace(db, getTraceUser(), `Actualizó el producto: ${product.nombre}`);

    saveDb({
        ...db,
        mockProducts: nextMockProducts,
        mockTraces: [...db.mockTraces, trace],
        nextTraceId: db.nextTraceId + 1,
    });

    return product;
};

export const deleteProduct = async (productId: number): Promise<void> => {
    const db = getDb();
    const product = db.mockProducts.find(p => p.id === productId);
    if (!product) return;

    const trace = createTrace(db, getTraceUser(), `Eliminó el producto: ${product.nombre}`);
    
    saveDb({
        ...db,
        mockProducts: db.mockProducts.filter(p => p.id !== productId),
        mockTraces: [...db.mockTraces, trace],
        nextTraceId: db.nextTraceId + 1,
    });
};

export const getSales = async (): Promise<Sale[]> => {
    const db = getDb();
    return db.mockSales;
};

export const addSale = async (sale: Omit<Sale, 'id' | 'fecha'>): Promise<Sale> => {
    const db = getDb();
    const newSale = { ...sale, id: db.nextSaleId, fecha: new Date().toISOString() };
    
    const nextMockProducts = db.mockProducts.map(p => {
        if (p.id === newSale.producto_id) {
            return { ...p, stock: p.stock - newSale.cantidad };
        }
        return p;
    });

    const trace = createTrace(db, newSale.gestor, `Creó una venta para el producto: ${sale.productName}`);
    
    saveDb({
        ...db,
        mockSales: [...db.mockSales, newSale],
        mockProducts: nextMockProducts,
        mockTraces: [...db.mockTraces, trace],
        nextSaleId: db.nextSaleId + 1,
        nextTraceId: db.nextTraceId + 1,
    });

    return newSale;
};

export const getTraces = async (): Promise<Trace[]> => {
    const db = getDb();
    return db.mockTraces;
};