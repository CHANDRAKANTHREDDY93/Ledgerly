// src/main.tsx
import { ViteReactSSG } from 'vite-react-ssg';
import { routes } from './routes';
import './styles/tailwind.css';
import './styles/index.scss';

export const createRoot = ViteReactSSG({ routes });
