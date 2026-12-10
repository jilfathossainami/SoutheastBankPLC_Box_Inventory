import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AppProvider } from './context/AppContext';
import { StorageService } from './services/storageService';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Application root element was not found');
}

const root = ReactDOM.createRoot(rootElement);
void StorageService.loadFromDatabase().then((connected) => {
  if (!connected) {
    root.render(
      <main className="flex min-h-screen items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-xl font-semibold">Database connection unavailable</h1>
          <p className="mt-2">Start the application with <code>npm run dev</code> to connect to Prisma.</p>
        </div>
      </main>,
    );
    return;
  }

  root.render(
    <React.StrictMode>
      <AppProvider>
        <App />
      </AppProvider>
    </React.StrictMode>,
  );
});
