import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';
import Login from './login';
import { AppProvider } from '../contexts/AppContext';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AppProvider>
            <Login />
        </AppProvider>
    </StrictMode>
);
