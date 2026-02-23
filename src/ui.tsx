import { createRoot } from 'react-dom/client';
import App from './App';

// Script runs at bottom of <body> — DOM is ready
const root = document.getElementById('root')!;
createRoot(root).render(<App />);
