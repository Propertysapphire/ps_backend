import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ModalProvider } from './context/ModalContext';
import { LeadProvider } from './context/LeadContext';
import ScrollToTop from './components/common/ScrollToTop';
import AppRoutes from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ToastProvider>
        <LeadProvider>
          <ModalProvider>
            <AppRoutes />
          </ModalProvider>
        </LeadProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
