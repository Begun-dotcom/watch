import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';           // ← Добавляем Redux
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { store } from './store/store';             // ← Импортируем store
import Router from './Routers';
import './assets/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>                       {/* ← Redux Provider */}
      <QueryClientProvider client={queryClient}>   {/* ← React Query Provider */}
        <Router />
      </QueryClientProvider>
    </Provider>
  </StrictMode>
);
