import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import './index.css';
import { makeRouter } from './router.ts';
const router=makeRouter();
await router.load();
createRoot(document.getElementById('root')!).render(<RouterProvider router={router}/>);
