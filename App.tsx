import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NavigationProvider, useNavigation } from './contexts/NavigationContext';
import LoginPage from './pages/LoginPage';
import MainLayout from './components/MainLayout';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from './pages/SalesPage';
import UsersPage from './pages/UsersPage';
import TracesPage from './pages/TracesPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import { Role } from './types';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const { page } = useNavigation();

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <DashboardPage />;
      case 'products':
        // Both roles can see products, but only admin can edit
        return user.rol === Role.ADMINISTRADOR ? <ProductsPage readOnly={false} /> : <ProductsPage readOnly={true} />;
      case 'sales':
        if (user.rol === Role.ADMINISTRADOR) {
          // Admin 'Sales' link shows all sales history
          return <SalesHistoryPage />; 
        }
        if (user.rol === Role.GESTOR) {
          // Gestor 'New Sale' link shows the point of sale UI
          return <SalesPage />;
        }
        return null;
      case 'sales-history':
        // Gestor's dedicated 'Sales History' link, filtering by unique username
        return <SalesHistoryPage userFilter={user.usuario} />; 
      case 'users':
        return <UsersPage />;
      case 'traces':
        return user.rol === Role.ADMINISTRADOR ? <TracesPage /> : <TracesPage userFilter={user.usuario} />;
      default:
        return <DashboardPage />;
    }
  };

  return <MainLayout>{renderPage()}</MainLayout>;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavigationProvider>
          <AppContent />
        </NavigationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;