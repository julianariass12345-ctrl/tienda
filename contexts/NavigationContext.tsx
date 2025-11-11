import React, { createContext, useState, useContext, ReactNode } from 'react';

export type Page = 'dashboard' | 'products' | 'sales' | 'users' | 'traces' | 'sales-history';

interface NavigationContextType {
  page: Page;
  navigate: (page: Page) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<Page>('dashboard');

  const navigate = (newPage: Page) => {
    setPage(newPage);
  };

  return (
    <NavigationContext.Provider value={{ page, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
};
