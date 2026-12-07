import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './styles/r5-sections.css';
import './styles/arena-auth.css';
import './styles/student-theme.css';

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
