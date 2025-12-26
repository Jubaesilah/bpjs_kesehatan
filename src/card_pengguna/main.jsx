import React from 'react';
import ReactDOM from 'react-dom/client';
import CardPengguna from './CardPengguna';
import { AppProvider } from '../contexts/AppContext';
import './card_pengguna.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider>
      <CardPengguna />
    </AppProvider>
  </React.StrictMode>
);
