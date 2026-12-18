import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './services/auth/provider';
import App from './app/App';
import './styles/main.css';
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <a href="#content" className="skip">
      Skip to content
    </a>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>,
);
